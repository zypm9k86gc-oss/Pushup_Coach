# /// script
# requires-python = ">=3.12"
# dependencies = ["garminconnect[workout]==0.3.23"]
# ///
"""SuperPaul: local Garmin Connect sender. Run with Python 3.12+."""
import getpass
import json
import sys
import time
from datetime import date, datetime, timezone
import os
from urllib.request import Request, urlopen

from garminconnect import Garmin
from garminconnect.workout import (RunningWorkout, WorkoutSegment, PaceTarget,
    CustomHeartRateTarget, create_targeted_distance_interval_step)

URL = "https://mifsmdwtzeyyahkrvhsv.supabase.co"
KEY = "sb_publishable_sptirg9hLhNkK4otj-sfXQ_DucVcuA3"
PLAN_JSON = r'''[{"id":"run-w01-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":5,"hrMin":117,"hrMax":136}]},{"id":"run-w01-quality","title":"Schwellenintervalle","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"cooldown","km":1.3,"hrMin":98,"hrMax":136}]},{"id":"run-w01-long","title":"Langer Lauf","steps":[{"kind":"easy","km":10,"hrMin":117,"hrMax":136}]},{"id":"run-w02-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w02-quality","title":"Längere Schwellenblöcke","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.4,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.4,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w02-long","title":"Langer Lauf","steps":[{"kind":"easy","km":12,"hrMin":117,"hrMax":136}]},{"id":"run-w03-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6.5,"hrMin":117,"hrMax":136}]},{"id":"run-w03-quality","title":"Lockerer Lauf vor dem 5-km-Test","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"easy","km":3,"hrMin":117,"hrMax":136},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"id":"run-w03-long","title":"Bestandsaufnahme (5 km)","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w04-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":5,"hrMin":117,"hrMax":136}]},{"id":"run-w04-quality","title":"Entlastung mit kurzen Intervallen","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"id":"run-w04-long","title":"Langer Lauf","steps":[{"kind":"easy","km":10,"hrMin":117,"hrMax":136}]},{"id":"run-w05-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6.5,"hrMin":117,"hrMax":136}]},{"id":"run-w05-quality","title":"Lockerer Lauf vor dem 5-km-Test","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"easy","km":3,"hrMin":117,"hrMax":136},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"id":"run-w05-long","title":"Bestandsaufnahme (5 km)","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w06-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w06-quality","title":"800-Meter-Intervalle","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"id":"run-w06-long","title":"Langer Lauf","steps":[{"kind":"easy","km":15,"hrMin":117,"hrMax":136}]},{"id":"run-w07-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w07-quality","title":"Locker vor dem Test","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w07-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w08-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w08-quality","title":"3 × 1 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":320,"paceMax":330},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w08-long","title":"Langer Lauf","steps":[{"kind":"easy","km":13,"hrMin":117,"hrMax":136}]},{"id":"run-w09-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w09-quality","title":"Locker vor dem Test","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w09-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w10-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w10-quality","title":"4 × 1 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":315,"paceMax":325},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":315,"paceMax":325},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":315,"paceMax":325},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":315,"paceMax":325},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w10-long","title":"Langer Lauf","steps":[{"kind":"easy","km":15,"hrMin":117,"hrMax":136}]},{"id":"run-w11-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w11-quality","title":"Locker vor dem Test","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w11-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w12-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w12-quality","title":"3 × 1,5 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1.5,"paceMin":310,"paceMax":320},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1.5,"paceMin":310,"paceMax":320},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1.5,"paceMin":310,"paceMax":320},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w12-long","title":"Langer Lauf","steps":[{"kind":"easy","km":16,"hrMin":117,"hrMax":136}]},{"id":"run-w13-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w13-quality","title":"Locker vor dem Test","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w13-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w14-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w14-quality","title":"4 × 1 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":305,"paceMax":315},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":305,"paceMax":315},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":305,"paceMax":315},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":305,"paceMax":315},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w14-long","title":"Langer Lauf","steps":[{"kind":"easy","km":14,"hrMin":117,"hrMax":136}]},{"id":"run-w15-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w15-quality","title":"Locker vor dem Test","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w15-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w16-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w16-quality","title":"3 × 2 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":300,"paceMax":310},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w16-long","title":"Langer Lauf","steps":[{"kind":"easy","km":17,"hrMin":117,"hrMax":136}]},{"id":"run-w17-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w17-quality","title":"Locker vor dem Test","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w17-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w18-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w18-quality","title":"5 × 1 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w18-long","title":"Langer Lauf","steps":[{"kind":"easy","km":18,"hrMin":117,"hrMax":136}]},{"id":"run-w19-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w19-quality","title":"Locker vor dem Test","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w19-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w20-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w20-quality","title":"3 × 2 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":288,"paceMax":298},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":288,"paceMax":298},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":288,"paceMax":298},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w20-long","title":"Langer Lauf","steps":[{"kind":"easy","km":19,"hrMin":117,"hrMax":136}]},{"id":"run-w21-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w21-quality","title":"Locker vor dem Test","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w21-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w22-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w22-quality","title":"2 × 3 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":3,"paceMin":284,"paceMax":294},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":3,"paceMin":284,"paceMax":294},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w22-long","title":"Langer Lauf","steps":[{"kind":"easy","km":16,"hrMin":117,"hrMax":136}]},{"id":"run-w23-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":5,"hrMin":117,"hrMax":136}]},{"id":"run-w23-quality","title":"Locker vor dem letzten Test","steps":[{"kind":"easy","km":5,"hrMin":117,"hrMax":136}]},{"id":"run-w23-long","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w24-easy","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":4,"hrMin":117,"hrMax":136}]},{"id":"run-w24-quality","title":"Beine lockern","steps":[{"kind":"easy","km":3,"hrMin":117,"hrMax":136}]},{"id":"run-w24-long","title":"Schliersee-Halbmarathon","steps":[{"kind":"race","km":21.0975,"paceMin":282,"paceMax":286}]}]'''
PLAN = {r["id"]:r for r in json.loads(PLAN_JSON)}


def workout(run):
    steps, duration = [], 0
    for i, part in enumerate(run["steps"], 1):
        target = None
        if "paceMin" in part:
            target = PaceTarget(lower_limit=1000/part["paceMax"], upper_limit=1000/part["paceMin"])
        elif "hrMin" in part:
            target = CustomHeartRateTarget(lower_limit=part["hrMin"], upper_limit=part["hrMax"])
        step = create_targeted_distance_interval_step(part["km"]*1000, i, target)
        kind = part["kind"]
        code = {"warmup":1, "cooldown":2, "recovery":4}.get(kind)
        if code:
            step.stepType = dict(stepTypeId=code, stepTypeKey=kind, displayOrder=code)
        steps.append(step)
        duration += part["km"]*(part.get("paceMin",360)+part.get("paceMax",360))/2
    return RunningWorkout(workoutName="SP "+run["id"][4:]+" "+run["title"],
        estimatedDurationInSecs=round(duration), workoutSegments=[WorkoutSegment(
            segmentOrder=1, sportType=dict(sportTypeId=1, sportTypeKey="running"), workoutSteps=steps)])


def transfer(api, job):
    training = workout(PLAN[job["run_id"]])
    day = date.fromisoformat(job["day"]).isoformat()
    # Reuse an upload if a previous attempt stopped before scheduling.
    for offset in range(0, 5000, 100):
        batch = api.get_workouts(start=offset, limit=100)
        existing = next((w for w in batch if w.get("workoutName")==training.workoutName), None)
        if existing or len(batch)<100:
            break
    else:
        raise ValueError("Zu viele Trainings")
    if existing:
        wid = existing["workoutId"]
        scheduled = api.get_scheduled_workouts_by_period(day, day)
        for event in scheduled:
            item = event.get("workout") or event
            if str(item.get("workoutId"))==str(wid) or item.get("workoutName")==training.workoutName:
                return
    else:
        wid = api.upload_running_workout(training)["workoutId"]
    api.schedule_workout(wid, day)


def request(path, data=None, token=None, method=None):
    headers = {"apikey":KEY, "Content-Type":"application/json","Prefer":"return=representation"}
    if token:
        headers["Authorization"] = "Bearer "+token
    body = None if data is None else json.dumps(data).encode()
    with urlopen(Request(URL+path, body, headers, method=method), timeout=15) as result:
        return json.load(result)


def serve(api, auth):
    endpoint = "/rest/v1/garmin_exports?"
    while True:
        if time.time() >= auth["expires_at"]-90:
            auth = request("/auth/v1/token?grant_type=refresh_token", {"refresh_token":auth["refresh_token"]})
        token = auth["access_token"]
        jobs = request(endpoint+"state=eq.waiting&order=created_at.desc&limit=5",token=token)
        for job in jobs:
            age = datetime.now(timezone.utc)-datetime.fromisoformat(job["created_at"])
            if age.total_seconds()>=90:
                continue
            row = endpoint+"request_id=eq."+job["request_id"]
            if not request(row+"&state=eq.waiting",{"state":"working"},token,"PATCH"):
                continue
            print(job["day"], job["run_id"])
            try:
                transfer(api, job)
                status = "sent"
                print("In Garmin Connect eingeplant.")
            except Exception as error:
                status = "check"
                print(type(error).__name__, "Bitte Garmin-Kalender prüfen.")
            request(row+"&state=eq.working",{"state":status},token,"PATCH")
        time.sleep(6)


def main():
    if "--test" in sys.argv:
        for run in PLAN.values():
            workout(run).to_dict()
        print(len(PLAN), "Trainings lokal geprüft. Keine Verbindung aufgebaut.")
        return
    if not sys.stdin.isatty():
        sys.exit("Bitte in einem interaktiven Terminal starten.")
    print("Nur eigene Konten koppeln. Passwörter werden nicht gespeichert.")
    auth = request("/auth/v1/token?grant_type=password",
                   {"email":input("SuperPaul E-Mail: ").strip(),"password":getpass.getpass("SuperPaul Passwort: ")})
    os.environ.pop("GARMINTOKENS", None)  # Do not silently use another saved account.
    api = Garmin(input("Garmin E-Mail: ").strip(), getpass.getpass("Garmin Passwort: "),
                 prompt_mfa=lambda:input("Garmin Bestätigungscode: ").strip(),retry_attempts=0)
    api.login()
    print("Bereit. Jetzt in SuperPaul senden. Beenden mit Strg+C.")
    serve(api,auth)


if __name__=="__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("Brücke beendet.")
    except Exception as error:
        sys.exit(type(error).__name__+" – Anmeldung oder Verbindung fehlgeschlagen. Bitte Konten und Netzwerk prüfen.")
