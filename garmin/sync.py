# /// script
# requires-python = ">=3.12"
# dependencies = ["garminconnect[workout]==0.3.23", "keyring==25.7.0"]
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
from pathlib import Path
import fcntl
import plistlib
import shlex
import shutil
import subprocess
import uuid
from datetime import timedelta
from zoneinfo import ZoneInfo
from urllib.error import HTTPError

ROOT = Path.home() / "Library/Application Support/SuperPaul"
AGENTS = Path.home() / "Library/LaunchAgents"
APP = Path.home() / "Applications/SuperPaul Sync.app"
TABLE = "/rest/v1/garmin_mac_sync"
SERVICE = "SuperPaul Sync"
PLAN_JSON = r'''[{"id":"run-w01-easy","date":"2026-11-24","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":5,"hrMin":117,"hrMax":136}]},{"id":"run-w01-quality","date":"2026-11-26","title":"Schwellenintervalle","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.7,"paceMin":330,"paceMax":340},{"kind":"cooldown","km":1.3,"hrMin":98,"hrMax":136}]},{"id":"run-w01-long","date":"2026-11-29","title":"Langer Lauf","steps":[{"kind":"easy","km":10,"hrMin":117,"hrMax":136}]},{"id":"run-w02-easy","date":"2026-12-01","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w02-quality","date":"2026-12-03","title":"Längere Schwellenblöcke","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.4,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"recovery","km":0.4,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":330,"paceMax":340},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w02-long","date":"2026-12-06","title":"Langer Lauf","steps":[{"kind":"easy","km":12,"hrMin":117,"hrMax":136}]},{"id":"run-w03-easy","date":"2026-12-08","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6.5,"hrMin":117,"hrMax":136}]},{"id":"run-w03-quality","date":"2026-12-10","title":"Lockerer Lauf vor dem 5-km-Test","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"easy","km":3,"hrMin":117,"hrMax":136},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"id":"run-w03-long","date":"2026-12-13","title":"Bestandsaufnahme (5 km)","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w04-easy","date":"2026-12-15","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":5,"hrMin":117,"hrMax":136}]},{"id":"run-w04-quality","date":"2026-12-17","title":"Entlastung mit kurzen Intervallen","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.35,"paceMin":320,"paceMax":330},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"id":"run-w04-long","date":"2026-12-20","title":"Langer Lauf","steps":[{"kind":"easy","km":10,"hrMin":117,"hrMax":136}]},{"id":"run-w05-easy","date":"2026-12-22","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6.5,"hrMin":117,"hrMax":136}]},{"id":"run-w05-quality","date":"2026-12-24","title":"Lockerer Lauf vor dem 5-km-Test","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"easy","km":3,"hrMin":117,"hrMax":136},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"id":"run-w05-long","date":"2026-12-27","title":"Bestandsaufnahme (5 km)","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w06-easy","date":"2026-12-29","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w06-quality","date":"2026-12-31","title":"800-Meter-Intervalle","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.3,"hrMin":98,"hrMax":136},{"kind":"work","km":0.8,"paceMin":300,"paceMax":310},{"kind":"cooldown","km":1,"hrMin":98,"hrMax":136}]},{"id":"run-w06-long","date":"2027-01-03","title":"Langer Lauf","steps":[{"kind":"easy","km":15,"hrMin":117,"hrMax":136}]},{"id":"run-w07-easy","date":"2027-01-05","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w07-quality","date":"2027-01-07","title":"Locker vor dem Test","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w07-long","date":"2027-01-10","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w08-easy","date":"2027-01-12","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w08-quality","date":"2027-01-14","title":"3 × 1 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":320,"paceMax":330},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":320,"paceMax":330},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w08-long","date":"2027-01-17","title":"Langer Lauf","steps":[{"kind":"easy","km":13,"hrMin":117,"hrMax":136}]},{"id":"run-w09-easy","date":"2027-01-19","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w09-quality","date":"2027-01-21","title":"Locker vor dem Test","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w09-long","date":"2027-01-24","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w10-easy","date":"2027-01-26","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w10-quality","date":"2027-01-28","title":"4 × 1 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":315,"paceMax":325},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":315,"paceMax":325},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":315,"paceMax":325},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":315,"paceMax":325},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w10-long","date":"2027-01-31","title":"Langer Lauf","steps":[{"kind":"easy","km":15,"hrMin":117,"hrMax":136}]},{"id":"run-w11-easy","date":"2027-02-02","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w11-quality","date":"2027-02-04","title":"Locker vor dem Test","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w11-long","date":"2027-02-07","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w12-easy","date":"2027-02-09","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w12-quality","date":"2027-02-11","title":"3 × 1,5 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1.5,"paceMin":310,"paceMax":320},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1.5,"paceMin":310,"paceMax":320},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1.5,"paceMin":310,"paceMax":320},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w12-long","date":"2027-02-14","title":"Langer Lauf","steps":[{"kind":"easy","km":16,"hrMin":117,"hrMax":136}]},{"id":"run-w13-easy","date":"2027-02-16","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w13-quality","date":"2027-02-18","title":"Locker vor dem Test","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w13-long","date":"2027-02-21","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w14-easy","date":"2027-02-23","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":6,"hrMin":117,"hrMax":136}]},{"id":"run-w14-quality","date":"2027-02-25","title":"4 × 1 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":305,"paceMax":315},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":305,"paceMax":315},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":305,"paceMax":315},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":305,"paceMax":315},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w14-long","date":"2027-02-28","title":"Langer Lauf","steps":[{"kind":"easy","km":14,"hrMin":117,"hrMax":136}]},{"id":"run-w15-easy","date":"2027-03-02","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w15-quality","date":"2027-03-04","title":"Locker vor dem Test","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w15-long","date":"2027-03-07","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w16-easy","date":"2027-03-09","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w16-quality","date":"2027-03-11","title":"3 × 2 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":300,"paceMax":310},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":300,"paceMax":310},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w16-long","date":"2027-03-14","title":"Langer Lauf","steps":[{"kind":"easy","km":17,"hrMin":117,"hrMax":136}]},{"id":"run-w17-easy","date":"2027-03-16","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w17-quality","date":"2027-03-18","title":"Locker vor dem Test","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w17-long","date":"2027-03-21","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w18-easy","date":"2027-03-23","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w18-quality","date":"2027-03-25","title":"5 × 1 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":1,"paceMin":290,"paceMax":300},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w18-long","date":"2027-03-28","title":"Langer Lauf","steps":[{"kind":"easy","km":18,"hrMin":117,"hrMax":136}]},{"id":"run-w19-easy","date":"2027-03-30","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w19-quality","date":"2027-04-01","title":"Locker vor dem Test","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w19-long","date":"2027-04-04","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w20-easy","date":"2027-04-06","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w20-quality","date":"2027-04-08","title":"3 × 2 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":288,"paceMax":298},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":288,"paceMax":298},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":2,"paceMin":288,"paceMax":298},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w20-long","date":"2027-04-11","title":"Langer Lauf","steps":[{"kind":"easy","km":19,"hrMin":117,"hrMax":136}]},{"id":"run-w21-easy","date":"2027-04-13","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w21-quality","date":"2027-04-15","title":"Locker vor dem Test","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w21-long","date":"2027-04-18","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w22-easy","date":"2027-04-20","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":7,"hrMin":117,"hrMax":136}]},{"id":"run-w22-quality","date":"2027-04-22","title":"2 × 3 km Tempo","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"work","km":3,"paceMin":284,"paceMax":294},{"kind":"recovery","km":0.5,"hrMin":98,"hrMax":136},{"kind":"work","km":3,"paceMin":284,"paceMax":294},{"kind":"cooldown","km":1.5,"hrMin":98,"hrMax":136}]},{"id":"run-w22-long","date":"2027-04-25","title":"Langer Lauf","steps":[{"kind":"easy","km":16,"hrMin":117,"hrMax":136}]},{"id":"run-w23-easy","date":"2027-04-27","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":5,"hrMin":117,"hrMax":136}]},{"id":"run-w23-quality","date":"2027-04-29","title":"Locker vor dem letzten Test","steps":[{"kind":"easy","km":5,"hrMin":117,"hrMax":136}]},{"id":"run-w23-long","date":"2027-05-02","title":"Bestandsaufnahme · 5 km","steps":[{"kind":"warmup","km":2,"hrMin":98,"hrMax":136},{"kind":"test","km":5},{"kind":"cooldown","km":2,"hrMin":98,"hrMax":136}]},{"id":"run-w24-easy","date":"2027-05-04","title":"Zone-2-Dauerlauf","steps":[{"kind":"easy","km":4,"hrMin":117,"hrMax":136}]},{"id":"run-w24-quality","date":"2027-05-06","title":"Beine lockern","steps":[{"kind":"easy","km":3,"hrMin":117,"hrMax":136}]},{"id":"run-w24-long","date":"2027-05-08","title":"Schliersee-Halbmarathon","steps":[{"kind":"race","km":21.0975,"paceMin":282,"paceMax":286}]}]'''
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


def now():
    return datetime.now(timezone.utc).isoformat()


class Pending(Exception):
    """Only predefined codes are shared with the web client."""


def targets(snapshot, today, known, extra):
    result = {}
    limit = today + timedelta(days=55)
    actions = snapshot.get("sessionActions") or {}
    for key, run in PLAN.items():
        action = actions.get("run:"+key) or {}
        if ((snapshot.get("runDone") or {}).get(key) or {}).get("done"):
            continue
        if action.get("status") == "cancelled":
            if key in known and (known[key].get("day") or known[key].get("target") or "") >= today.isoformat():
                result[key] = None
            continue
        day = date.fromisoformat(action["newDate"] if action.get("status")=="moved" else run["date"])
        if day>=today and (day<=limit or key in known or key in extra):
            result[key] = day.isoformat()
        elif key in known and (known[key].get("day") or known[key].get("target") or "")>=today.isoformat() and day<today:
            result[key] = None
    return result


def changes(wanted, known):
    return [k for k, day in wanted.items()
            if day != known.get(k,{}).get("day") or known.get(k,{}).get("uncertain")]


def lookup(api, wid, day, title):
    # Calendar event IDs are not workout template IDs. Check both before edits.
    date_obj = date.fromisoformat(day)
    month = api.get_scheduled_workouts(date_obj.year,date_obj.month)
    if not isinstance(month.get("calendarItems"),list):
        raise Pending("calendar")
    found = []
    for item in month["calendarItems"]:
        if item.get("itemType")!="workout" or str(item.get("date"))[:10]!=day:
            continue
        if str(item.get("workoutId"))!=str(wid) and item.get("title")!=title:
            continue
        sid = item.get("scheduleId") or item.get("id")
        if not sid:
            raise Pending("calendar")
        row = api.get_scheduled_workout_by_id(sid)
        real = (row.get("workout") or {}).get("workoutId") or row.get("workoutId")
        if str(real)!=str(wid) or str(row.get("calendarDate") or row.get("date"))[:10]!=day:
            raise Pending("calendar")
        found.append(sid)
    if len(found)>1:
        raise Pending("calendar")
    return found[0] if found else None


def reconcile(api, wanted, known, save):
    library = {}
    for start in range(0,5000,100):
        batch = api.get_workouts(start=start,limit=100)
        for w in batch:
            library.setdefault(w["workoutName"],[]).append(w["workoutId"])
        if len(batch)<100:
            break
    else:
        raise Pending("calendar")
    conflict=False
    for key in changes(wanted,known):
        try:
            apply_change(api,library,key,wanted,known,save)
            time.sleep(0.5)
        except Pending as err:
            if str(err)!="calendar":
                raise
            conflict=True
    if conflict:
        raise Pending("calendar")


def apply_change(api,library,key,wanted,known,save):
    day = wanted[key]
    old = known.get(key,{})
    training = workout(PLAN[key])
    title = training.workoutName
    ids = library.get(title,[])
    if len(ids)>1 or (old.get("wid") and str(old["wid"]) not in map(str,ids)):
        raise Pending("calendar")
    if not ids and old:
        raise Pending("calendar")
    wid = ids[0] if ids else api.upload_running_workout(training)["workoutId"]
    source = old.get("day")
    if old.get("uncertain") and old.get("target")!=day:
        raise Pending("calendar")
    prior = lookup(api,wid,source,title) if source else None
    current = (lookup(api,wid,day,title) if day and ids and day!=source else prior if day==source else None)
    if source and day!=source and prior and current:
        raise Pending("calendar")
    if source and not prior and not current and not old.get("uncertain") and day:
        raise Pending("calendar")
    if not current and not prior and old.get("uncertain") and day:
        raise Pending("calendar")
    if not current and (prior or day):
        known[key] = dict(wid=wid, day=source, target=day, uncertain=True)
        save()
        if day is None:
            api.unschedule_workout(prior)
        elif prior:
            api.reschedule_workout(prior,day)
        else:
            api.schedule_workout(wid,day)
    if day:
        known[key] = dict(wid=wid,day=day)
    else:
        known.pop(key,None)
    save()


def request(path, body=None, token=None, method=None):
    headers = {"apikey":KEY,"Content-Type":"application/json","Prefer":"resolution=merge-duplicates,return=minimal"}
    if token:
        headers["Authorization"]="Bearer "+token
    data = json.dumps(body).encode() if body is not None else None
    with urlopen(Request(URL+path.replace(">","%3E"),data,headers,method=method),timeout=20) as res:
        raw = res.read()
        return json.loads(raw) if raw else None


def vault():
    from keyring.backends.macOS import Keyring
    return Keyring()


def store(name,value):
    vault().set_password(SERVICE,name,value)


def restore(name):
    value = vault().get_password(SERVICE,name)
    if not value:
        raise Pending("login")
    return value


def cloud():
    auth=request("/auth/v1/token?grant_type=refresh_token",{"refresh_token":restore("SuperPaul")})
    store("SuperPaul",auth["refresh_token"])
    return auth


def sync(auth, today):
    uid = auth["user"]["id"]
    owner,garmin_name = json.loads(restore("Pair"))
    if uid!=owner:
        raise Pending("login")
    def db(path,body=None,method=None):
        return request(path,body,auth["access_token"],method)
    path=ROOT/(uid+".json")
    state=json.loads(path.read_text()) if path.exists() else {"known":{}}
    known=state["known"]
    def save():
        tmp=path.with_suffix(".tmp")
        tmp.write_text(json.dumps(state))
        tmp.replace(path)
    def report(reason):
        days={k:v["day"] for k,v in known.items() if v.get("day") and not v.get("uncertain")}
        payload=dict(checked=now(),reason=reason,days=days,last=state.get("last"),until=state.get("until"))
        db(TABLE,dict(user_id=uid,scope="report",ticket=str(uuid.uuid4()),payload=payload))
    jobs=[j for j in db(TABLE+"?select=scope,ticket,payload") if j["scope"]!="report"]
    api=None
    issue="cloud"
    try:
        rows=db("/rest/v1/training_snapshots?select=revision,actions:data->sessionActions,done:data->runDone,control:data->planControl&order=revision.desc&limit=1")
        if not rows:
            raise Pending("backup")
        row=rows[0]
        if (row["control"] or {}).get("paused"):
            raise Pending("paused")
        if "migrated" not in state:
            for j in db("/rest/v1/garmin_exports?select=run_id,day&state=eq.sent"):
                if j["run_id"] in PLAN:
                    known.setdefault(j["run_id"],{"day":j["day"]})
            state["migrated"]=True
            save()
        wanted=targets(dict(sessionActions=row["actions"],runDone=row["done"]),today,known,{j["scope"] for j in jobs})
        state["wanted"]=wanted
        removed=state.setdefault("removed",{})
        for key,day in wanted.items():
            if day:removed.pop(key,None)
            elif known.get(key,{}).get("day"):removed[key]=known[key]["day"]
        save()
        if changes(wanted,known):
            report("working")
            issue="login"
            api=Garmin(retry_attempts=0)
            api.login(restore("Garmin"))
            if not garmin_name or api.display_name!=garmin_name:
                raise Pending("login")
            store("Garmin",api.client.dumps())
            issue="garmin"
            reconcile(api,wanted,known,save)
        issue="cloud"
        state.update(last=now(),until=(today+timedelta(days=55)).isoformat())
        save()
        report("")
        if jobs:
            tickets=",".join(str(uuid.UUID(j["ticket"])) for j in jobs)
            db(TABLE+"?scope=neq.report&ticket=in.("+tickets+")",method="DELETE")
        return "Abgleich abgeschlossen."
    except Exception as exc:
        if isinstance(exc,Pending):
            issue=str(exc)
        elif "TooManyRequests" in type(exc).__name__:
            issue="limit"
        elif "Authentication" in type(exc).__name__:
            issue="login"
        elif "Connection" in type(exc).__name__ and issue=="login":
            issue="garmin"
        report(issue)
        raise Pending(issue) from None
    finally:
        if api and api.display_name==garmin_name and api.client.di_refresh_token:
            store("Garmin",api.client.dumps())


PYTHON=ROOT/"env/bin/python"
SCRIPT=ROOT/"sync.py"
DOMAIN=f"gui/{os.getuid()}"


def agent_specs():
    cmd=[str(PYTHON),"-I",str(SCRIPT)]
    return [
        dict(Label="de.superpaul.sync.login",RunAtLoad=True,ProcessType="Background",
             ProgramArguments=["/bin/sh","-c",'sleep 300; exec "$@"',"delay",*cmd]),
        dict(Label="de.superpaul.sync.daily",StartCalendarInterval=dict(Hour=18,Minute=0),
             ProcessType="Background",ProgramArguments=cmd)
    ]


def agents(enable):
    AGENTS.mkdir(parents=True,exist_ok=True)
    for spec in agent_specs():
        path=AGENTS/(spec["Label"]+".plist")
        if path.exists():
            subprocess.run(["/bin/launchctl","bootout",DOMAIN+"/"+spec["Label"]],stderr=subprocess.DEVNULL)
            path.unlink()
        if enable:
            path.write_bytes(plistlib.dumps(spec))
            subprocess.run(["/bin/launchctl","bootstrap",DOMAIN,str(path)],check=True)


import base64
import html
import tempfile

# Rendered from super-paul-icon.svg, the Home Screen icon.
ICON = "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"

def build_app():
    APP.parent.mkdir(parents=True,exist_ok=True)
    command=shlex.join([str(PYTHON),"-I",str(SCRIPT),"--show"])
    apple='with timeout of 900 seconds\nset msg to do shell script '+json.dumps(command,ensure_ascii=False)+'\nend timeout\nif msg is not "" then display dialog msg with title "SuperPaul Sync" buttons {"OK"} default button 1'
    with tempfile.TemporaryDirectory(dir=APP.parent) as temp:
        bundle=Path(temp)/APP.name
        subprocess.run(["/usr/bin/osacompile","-o",str(bundle),"-e",apple],check=True)
        contents=bundle/"Contents"
        info=contents/"Info.plist"
        meta=plistlib.loads(info.read_bytes())
        meta.update(CFBundleIconFile="SuperPaul.icns",CFBundleIdentifier="de.superpaul.sync",CFBundleVersion="76")
        info.write_bytes(plistlib.dumps(meta))
        def block(tag,data):
            return tag+(len(data)+8).to_bytes(4,"big")+data
        icon=block(b"icns",block(b"ic09",base64.b64decode(ICON)))
        (contents/"Resources"/"SuperPaul.icns").write_bytes(icon)
        subprocess.run(["/usr/bin/codesign","--force","--sign","-",str(bundle)],check=True)
        old=Path(temp)/"old.app"
        if APP.exists():
            APP.rename(old)
        try:
            bundle.rename(APP)
        except Exception:
            if old.exists():old.rename(APP)
            raise

def display_day(day):
    return date.fromisoformat(day).strftime("%d.%m.%Y")

def overview(state,status):
    entries=[]
    known=state.get("known",{})
    wanted=state.get("wanted",{})
    removed=state.get("removed",{})
    for key in set(known)|set(wanted)|set(removed):
        if key not in PLAN:continue
        old=known.get(key,{})
        day=wanted.get(key) or old.get("target") or old.get("day") or removed.get(key) or PLAN[key]["date"]
        if old.get("uncertain"):
            label="Bestätigung offen"
        elif key in wanted and wanted[key]!=old.get("day"):
            label="Absage ausstehend" if not wanted[key] else "Verschiebung ausstehend" if old.get("day") else "Ausstehend"
        elif old.get("day"):
            label="Übertragen"
        elif key in removed:
            label="Entfernt"
        else:continue
        entries.append((day,key,label))
    sent=sum(label=="Übertragen" for _,_,label in entries)
    pending=sum(label not in ("Übertragen","Entfernt") for _,_,label in entries)
    rows=[]
    for day,key,label in sorted(entries):
        run=PLAN[key]
        km=sum(step["km"] for step in run["steps"])
        style={"Übertragen":"yes","Entfernt":"off"}.get(label,"wait")
        rows.append(f'<tr><td>{display_day(day)}</td><td>{html.escape(run["title"])}<small>{km:.2f} km · {len(run["steps"])} Abschnitte</small></td><td class="{style}">{label}</td></tr>'.replace(f"{km:.2f} km",f"{km:.2f}".replace(".",",")+" km"))
    stamp="noch keiner"
    if state.get("last"):
        stamp=datetime.fromisoformat(state["last"]).astimezone().strftime("%d.%m.%Y · %H:%M")
    return f"""<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<title>SuperPaul Sync</title><style>
:root{{color-scheme:light dark}}body{{margin:36px auto;padding:0 16px;max-width:780px;font:16px -apple-system,system-ui;background:light-dark(#f2f2f7,#111113);color:light-dark(#161618,#fafafa)}}
header{{display:flex;align-items:center;gap:14px}}h1{{font-size:28px;margin:0}}p,small,th{{color:light-dark(#585862,#bdbdc6)}}small{{display:block;margin-top:4px}}section{{padding:20px;border-radius:20px;background:light-dark(white,#202023);margin-top:20px;overflow:auto}}
b{{font-size:21px}}table{{border-collapse:collapse;width:100%;text-align:left}}td,th{{padding:14px 6px;border-bottom:1px solid #8883}}th{{font-size:13px}}.yes{{color:light-dark(#007739,#61df91)}}.wait{{color:light-dark(#a14b00,#ffb543)}}.off{{opacity:.7}}
</style><header><img width="66" alt="" src="data:image/png;base64,{ICON}"><div><h1>SuperPaul Sync</h1>SuperPaul → Garmin Connect</div></header>
<section><b>{sent} übertragen · {pending} offen</b><p>{html.escape(status)}</p><small>Letzter erfolgreicher Abgleich · {stamp}</small></section>
<section><table><thead><tr><th>Termin</th><th>Lauftraining</th><th>Übertragungsstatus</th></tr></thead><tbody>{''.join(rows)}</tbody></table>
{'' if rows else '<p>Noch keine lokalen Übertragungsdaten.</p>'}</section>
<p>Lokaler Stand beim Öffnen. Für einen neuen Abgleich SuperPaul Sync erneut starten. Die Übernahme auf die Uhr prüfst du in Garmin Connect.</p></html>"""

def show(status):
    uid,_=json.loads(restore("Pair"))
    path=ROOT/(uid+".json")
    state=json.loads(path.read_text()) if path.exists() else {}
    page=ROOT/"SuperPaul.html"
    page.write_text(overview(state,status),encoding="utf-8")
    subprocess.run(["/usr/bin/open",str(page)],check=True)


def install():
    uv=shutil.which("uv")
    if not uv:
        sys.exit("Bitte mit uv run sync.py --setup starten.")
    shutil.copyfile(Path(__file__),SCRIPT)
    if not PYTHON.exists():
        subprocess.run([uv,"venv","--python",sys.executable,str(ROOT/"env")],check=True)
    subprocess.run([uv,"pip","install","--python",str(PYTHON),
                    "garminconnect[workout]==0.3.23","keyring==25.7.0"],check=True)
    os.execv(PYTHON,[str(PYTHON),"-I",str(SCRIPT),"--pair"])


def pair():
    if not sys.stdin.isatty():
        sys.exit("Interaktives Terminal erforderlich.")
    auth=request("/auth/v1/token?grant_type=password",
                 dict(email=input("SuperPaul E-Mail: ").strip(),password=getpass.getpass("SuperPaul Passwort: ")))
    api=Garmin(input("Garmin E-Mail: ").strip(),getpass.getpass("Garmin Passwort: "),
               prompt_mfa=lambda:input("Garmin Bestätigungscode: ").strip(),retry_attempts=0)
    api.login()
    print("Zielkonto bei Garmin:",api.get_full_name() or api.display_name)
    previous=vault().get_password(SERVICE,"Pair")
    if previous and json.loads(previous)!=[auth["user"]["id"],api.display_name]:
        sys.exit("Die bestehende Kontokopplung stimmt nicht überein. Bitte Konten prüfen.")
    print("Ab jetzt werden acht Wochen eingeplant. Geänderte SuperPaul-Termine werden verschoben oder abgesagt.")
    if input("Einrichten und jetzt synchronisieren? [ja/nein] ").strip().lower()!="ja":
        sys.exit("Abgebrochen.")
    store("Garmin",api.client.dumps())
    store("SuperPaul",auth["refresh_token"])
    store("Pair",json.dumps([auth["user"]["id"],api.display_name]))
    build_app()
    agents(True)
    print("Eingerichtet. Doppelklick für manuellen Abgleich:",APP)
    return auth


def main():
    if "--test" in sys.argv:
        for item in PLAN.values():
            workout(item).to_dict()
        for spec in agent_specs():
            assert plistlib.loads(plistlib.dumps(spec))==spec
        return f"{len(PLAN)} Läufe und beide Zeitpläne lokal geprüft."
    if sys.platform!="darwin":
        sys.exit("macOS erforderlich.")
    os.umask(0o077)
    os.environ.pop("GARMINTOKENS",None)
    ROOT.mkdir(parents=True,exist_ok=True)
    if "--setup" in sys.argv:
        install()
    with (ROOT/"sync.lock").open("a") as lock:
        try:
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except BlockingIOError:
            return "Abgleich läuft bereits."
        if "--update" in sys.argv:
            if not SCRIPT.exists() or not PYTHON.exists():
                sys.exit("Bitte zuerst uv run sync.py --setup ausführen.")
            backup=SCRIPT.read_bytes()
            try:
                if Path(__file__).resolve()!=SCRIPT.resolve():
                    shutil.copyfile(Path(__file__),SCRIPT)
                build_app()
            except Exception:
                SCRIPT.write_bytes(backup)
                raise
            return "Aktualisiert. SuperPaul Sync im Programme-Ordner öffnen."
        if "--stop" in sys.argv:
            (ROOT/"SuperPaul.html").unlink(missing_ok=True)
            agents(False)
            for name in ("SuperPaul","Garmin","Pair"):
                if vault().get_password(SERVICE,name):
                    vault().delete_password(SERVICE,name)
            return "Automatik deaktiviert und lokale Sitzungen entfernt."
        auth=pair() if "--pair" in sys.argv else cloud()
        return sync(auth,datetime.now(ZoneInfo("Europe/Berlin")).date())


if __name__=="__main__":
    try:
        msg=main()
    except Pending as err:
        msg="Ausstehend · "+({"login":"Anmeldung prüfen und --setup wiederholen.",
          "cloud":"SuperPaul-Cloud prüfen.","garmin":"Garmin-Verbindung prüfen.",
          "calendar":"Garmin-Kalender nicht eindeutig. Bitte Termine prüfen.",
          "paused":"Plan pausiert.","backup":"Cloud-Sicherung fehlt.","limit":"Garmin-Anfragelimit erreicht."}.get(str(err),"Bitte erneut versuchen."))
    except HTTPError as err:
        msg="Ausstehend · Cloud-Anmeldung oder Verbindung prüfen. HTTP "+str(err.code)
    except Exception as err:
        msg="Ausstehend · "+(type(err).__name__+" – Netzwerk, Schlüsselbund und Anmeldung prüfen.")

    if "--show" in sys.argv:
        try:
            show(msg)
        except Exception:
            print(msg+" Übersicht konnte nicht geöffnet werden.")
    else:
        print(msg)
