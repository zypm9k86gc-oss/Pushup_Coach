import unittest
from unittest.mock import Mock, patch
import bridge
import time
from datetime import datetime, timezone
from bridge import PLAN, transfer, workout


class TestSender(unittest.TestCase):
    def test_plan(self):
        self.assertEqual(len(PLAN),72)
        for run in PLAN.values():
            data = workout(run).to_dict()
            steps = data["workoutSegments"][0]["workoutSteps"]
            for src,step in zip(run["steps"],steps,strict=True):
                self.assertAlmostEqual(src["km"]*1000,step["endConditionValue"])
                if "paceMin" in src:
                    self.assertAlmostEqual(1000/step["targetValueOne"],src["paceMax"])
                    self.assertAlmostEqual(1000/step["targetValueTwo"],src["paceMin"])
                elif "hrMin" in src:
                    self.assertEqual((step["targetValueOne"],step["targetValueTwo"]),(src["hrMin"],src["hrMax"]))

    def test_poll_to_calendar(self):
        api=Mock()
        api.get_workouts.return_value=[]
        api.upload_running_workout.return_value={"workoutId":12}
        job=dict(day="2027-01-21",run_id="run-w08-quality",request_id="test",created_at=datetime.now(timezone.utc).isoformat())
        with patch.object(bridge,"request",side_effect=[[job],[job],[job]]) as req, patch.object(bridge.time,"sleep",side_effect=KeyboardInterrupt):
            with self.assertRaises(KeyboardInterrupt):
                bridge.serve(api,dict(access_token="test",expires_at=time.time()+180))
        self.assertEqual(req.call_args_list[1].args[1],{"state":"working"})
        self.assertEqual(req.call_args_list[2].args[1],{"state":"sent"})
        api.schedule_workout.assert_called_once_with(12,job["day"])

    def test_repeat(self):
        api=Mock()
        job={"day":"2027-01-21","run_id":"run-w08-quality"}
        api.get_workouts.return_value=[]
        api.upload_running_workout.return_value={"workoutId":45}
        transfer(api,job)
        item=dict(workoutId=45,workoutName=workout(PLAN[job["run_id"]]).workoutName)
        api.get_workouts.return_value=[item]
        api.get_scheduled_workouts_by_period.return_value=[{"workout":item}]
        transfer(api,job)
        api.schedule_workout.assert_called_once_with(45,job["day"])
        api.get_scheduled_workouts_by_period.return_value=[]
        transfer(api,job)
        self.assertEqual(api.schedule_workout.call_count,2)
        api.upload_running_workout.assert_called_once()


if __name__=="__main__":
    unittest.main()
