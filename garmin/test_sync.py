import json
import plistlib
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest.mock import Mock, patch
import sync as s

DAY=date(2026,12,28)
KEY="run-w06-easy"
DAY1="2026-12-29"
DAY2="2027-01-02"


class TestSync(unittest.TestCase):
    def test_calendar(self):
        plan=s.targets({},DAY,{},set())
        self.assertEqual(len(plan),24)
        self.assertEqual(plan[KEY],DAY1)
        self.assertEqual(s.changes(plan,{k:dict(day=d) for k,d in plan.items()}),[])
        changes={"sessionActions":{"run:"+KEY:dict(status="cancelled")},"runDone":{"run-w06-quality":dict(done=True)}}
        plan=s.targets(changes,DAY,{KEY:dict(day=DAY1)},{"run-w24-long"})
        self.assertIsNone(plan[KEY])
        self.assertNotIn("run-w06-quality",plan)
        self.assertIn("run-w24-long",plan)

    def test_agents(self):
        login,daily=s.agent_specs()
        self.assertIn("sleep 300",login["ProgramArguments"][2])
        self.assertEqual(daily["StartCalendarInterval"],dict(Hour=18,Minute=0))
        for job in login,daily:
            self.assertNotIn("KeepAlive",job)
            self.assertNotIn("StartInterval",job)
            self.assertEqual(job,plistlib.loads(plistlib.dumps(job)))

    def test_edits_and_recovery(self):
        api=Mock()
        api.get_workouts.return_value=[]
        api.upload_running_workout.return_value={"workoutId":32}
        known={}
        s.reconcile(api,{KEY:DAY1},known,lambda:None)
        api.schedule_workout.assert_called_once_with(32,DAY1)
        api.get_workouts.return_value=[dict(workoutId=32,workoutName=s.workout(s.PLAN[KEY]).workoutName)]
        def event(day,wid=32):
            api.get_scheduled_workouts.return_value={"calendarItems":[dict(date=day,itemType="workout",id=89,workoutId=32)]}
            api.get_scheduled_workout_by_id.return_value=dict(workout=dict(workoutId=wid),calendarDate=day)
        event(DAY1)
        api.reschedule_workout.side_effect=TimeoutError
        with self.assertRaises(TimeoutError):
            s.reconcile(api,{KEY:DAY2},known,lambda:None)
        event(DAY2)
        s.reconcile(api,{KEY:DAY2},known,lambda:None)
        api.reschedule_workout.assert_called_once_with(89,DAY2)
        self.assertEqual(known[KEY]["day"],DAY2)
        event(DAY2,777)
        with self.assertRaises(s.Pending):
            s.reconcile(api,{KEY:None},known,lambda:None)
        api.unschedule_workout.assert_not_called()
        event(DAY2)
        s.reconcile(api,{KEY:None},known,lambda:None)
        api.unschedule_workout.assert_called_once_with(89)
        self.assertFalse(known)

    @patch.object(s.time,"sleep",return_value=None)
    def test_full_and_idle(self,delay):
        auth=dict(user=dict(id="owner"),access_token="fake")
        reports=[]
        calls=[]
        jobs=[dict(scope="window",ticket=str(s.uuid.uuid4()),payload={})]
        def request(path,body,token,method):
            calls.append(path)
            if path.startswith("/rest/v1/training_snapshots"):
                return [dict(actions={},done={},control={})]
            if path.startswith("/rest/v1/garmin_exports"):
                return []
            if method=="DELETE":
                jobs.clear()
            elif body:
                reports.append(body["payload"])
            else:
                return jobs
        with tempfile.TemporaryDirectory() as td,patch.object(s,"ROOT",Path(td)),patch.object(s,"request",request),patch.object(s,"store"),patch.object(s,"restore",side_effect=lambda name:json.dumps(["owner","mac"]) if name=="Pair" else "token"),patch.object(s,"Garmin") as garmin:
            api=garmin.return_value
            api.display_name="mac"
            api.get_workouts.return_value=[]
            api.upload_running_workout.side_effect=[{"workoutId":i} for i in range(1,25)]
            api.login.side_effect=s.Pending("login")
            with self.assertRaises(s.Pending):s.sync(auth,DAY)
            self.assertTrue(jobs)
            page=s.overview(json.loads((Path(td)/"owner.json").read_text()),"Login")
            self.assertIn("0 übertragen · 24 offen",page)
            self.assertEqual(reports[-1]["reason"],"login")
            api.login.side_effect=None
            s.sync(auth,DAY)
            self.assertFalse(jobs)
            self.assertEqual(len(reports[-1]["days"]),24)
            self.assertEqual(api.schedule_workout.call_count,24)
            page=s.overview(json.loads((Path(td)/"owner.json").read_text()),"OK")
            self.assertIn("24 übertragen · 0 offen",page)
            self.assertIn("29.12.2026",page)
            garmin.reset_mock()
            s.sync(auth,DAY)
            garmin.assert_not_called()


if __name__=="__main__":
    unittest.main()
