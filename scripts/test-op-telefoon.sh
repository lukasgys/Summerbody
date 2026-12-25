#!/bin/bash
# Installeert de vorige versie, zet de nieuwe erover en controleert of de app opent en blijft draaien.
set -e
app=com.lukasgys.summerbody
mkdir -p beeld
start() { adb shell monkey -p $app -c android.intent.category.LAUNCHER 1 > /dev/null; sleep 20; }
adb install oud/summer-body.apk
start
adb exec-out screencap -p > beeld/1-vorige.png
adb logcat -c
adb install -r nieuw/summer-body.apk
start
adb exec-out screencap -p > beeld/2-nieuwe.png
adb shell pidof $app
adb logcat -d > beeld/logboek.txt
if grep -E "FATAL EXCEPTION|Uncaught" beeld/logboek.txt; then exit 1; fi
# De tekst op het scherm moet van de app komen, niet van een foutpagina.
adb shell uiautomator dump /sdcard/scherm.xml > /dev/null
adb pull /sdcard/scherm.xml beeld/scherm.xml > /dev/null
grep -q "Summer Body" beeld/scherm.xml
