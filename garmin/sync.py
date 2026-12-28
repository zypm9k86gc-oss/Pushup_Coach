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
    APP.parent.mkdir(parents=True,exist_ok=True)
    command=shlex.join([str(PYTHON),"-I",str(SCRIPT)])
    apple='with timeout of 900 seconds\nset msg to do shell script '+json.dumps(command,ensure_ascii=False)+'\nend timeout\ndisplay dialog msg with title "SuperPaul Sync" buttons {"OK"} default button 1'
    subprocess.run(["/usr/bin/osacompile","-o",str(APP),"-e",apple],check=True)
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
        if "--stop" in sys.argv:
            agents(False)
            for name in ("SuperPaul","Garmin","Pair"):
                if vault().get_password(SERVICE,name):
                    vault().delete_password(SERVICE,name)
            return "Automatik deaktiviert und lokale Sitzungen entfernt."
        auth=pair() if "--pair" in sys.argv else cloud()
        return sync(auth,datetime.now(ZoneInfo("Europe/Berlin")).date())


if __name__=="__main__":
    try:
        print(main())
    except Pending as err:
        print("Ausstehend ·",{"login":"Anmeldung prüfen und --setup wiederholen.",
          "cloud":"SuperPaul-Cloud prüfen.","garmin":"Garmin-Verbindung prüfen.",
          "calendar":"Garmin-Kalender nicht eindeutig. Bitte Termine prüfen.",
          "paused":"Plan pausiert.","backup":"Cloud-Sicherung fehlt.","limit":"Garmin-Anfragelimit erreicht."}.get(str(err),"Bitte erneut versuchen."))
    except HTTPError as err:
        print("Ausstehend · Cloud-Anmeldung oder Verbindung prüfen. HTTP",err.code)
    except Exception as err:
        print("Ausstehend ·",type(err).__name__,"– Netzwerk, Schlüsselbund und Anmeldung prüfen.")
