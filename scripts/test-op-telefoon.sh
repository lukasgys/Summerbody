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
pid=$(adb shell pidof $app | tr -d '\r')
test -n "$pid"
adb logcat -d > beeld/logboek.txt
# Alleen fouten van de app zelf tellen: Android schrijft ook fouten van andere programma's in dit logboek.
if grep -E "Process: $app,|ANR in $app" beeld/logboek.txt; then exit 1; fi
if grep -E "^[^ ]+ +[^ ]+ +$pid .*(FATAL|Uncaught)" beeld/logboek.txt; then exit 1; fi
# De tekst op het scherm moet van de app komen, niet van een foutpagina.
# Android geeft de tekst van een webscherm pas vrij na een eerste vraag, dus proberen we het een paar keer.
for poging in 1 2 3 4 5 6 7 8 9 10; do
  adb shell uiautomator dump /sdcard/scherm.xml > /dev/null || true
  adb pull /sdcard/scherm.xml beeld/scherm.xml > /dev/null || true
  if grep -q "Summer Body" beeld/scherm.xml; then echo "Tekst gevonden bij poging $poging"; exit 0; fi
  sleep 3
done
echo "De tekst van de app staat niet op het scherm"
exit 1
