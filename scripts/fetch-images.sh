#!/usr/bin/env bash
# Re-télécharge les photos Unsplash utilisées par l'app dans public/img.
set -e
cd "$(dirname "$0")/../public/img"
dl(){ curl -s -m 30 -o "$1.jpg" "https://images.unsplash.com/photo-$2?$3&auto=format&fm=jpg&q=72"; }
P="w=480&h=480&fit=crop&crop=faces"; C="w=900&h=700&fit=crop"; W="w=2000&h=1300&fit=crop"
dl hero-worship 1438232992991-995b7058bbb3 "w=2400&h=1500&fit=crop"
dl worship-hands 1478147427282-58a87a120781 "$W"; dl community-sunset 1511632765486-a01980e01a18 "$W"
dl friends 1529156069898-49953e39b3ac "$W"; dl biz-talk 1556761175-5973dc0f32e7 "$W"
for x in "bible 1445445290350-18a3b86e0b5a" "bible-hands 1504052434569-70ad5836ab65" "worship-neon 1507692049790-de58290a4334" \
 "cat-tech 1498050108023-c5249f4df085" "cat-photo 1516035069371-29a1b244cc32" "cat-photo2 1452587925148-ce544e77e70d" \
 "cat-event 1511795409834-ef04bbd61622" "cat-food 1555244162-803834f70033" "cat-food2 1504674900247-0877df9cc836" \
 "cat-build 1503387762-592deb58ef4e" "cat-hair 1522337360788-8b13dee7a37e" "cat-salon 1560066984-138dadb4c035" \
 "cat-training 1524178232363-1fb2b075b655" "cat-wedding 1519741497674-611481863552" "biz-meeting 1517048676732-d65bc937f952" \
 "biz-team 1521737604893-d14cc237f11d" "biz-cowork 1542744173-8e7e53415bb0" "biz-laptop 1517245386807-bb43f82c33c4" \
 "biz-students 1522202176988-66273c2fd55f" "biz-friends 1543269865-cbf427effbad" "handshake 1521791136064-7986c2920216" \
 "hands-help 1600880292089-90a7e086ee0c" "sol-kids 1488521787991-ed7bbaae773c" "sol-boxes 1593113598332-cd288d649433" \
 "sol-volunteer 1559027615-cd4628902d4a" "notes 1529070538774-1843cb3265df" "conference 1515187029135-18ee286d815b"; do set -- $x; dl "$1" "$2" "$C"; done
for x in "chloe 1544005313-94ddf0286df2" "ben 1507003211169-0a1dd7228f2d" "ava 1531123897727-8f129e1688ce" "kai 1539571696357-5a69c17a67c6" \
 "liam 1500648767791-00dcc994a43e" "maria 1546961329-78bef0414d7c" "grace 1507152832244-10d45c7eda57" "samuel 1472099645785-5658abf4ff4e" \
 "nathan 1531384441138-2736e62e0919" "esther 1573497019940-1c28c88b4f3e" "sarah 1494790108377-be9c29b29330" "julie 1573496359142-b8d87734a5a2" \
 "ines 1567532939604-b6b5b0db2604" "marc 1560250097-0b93528c311a" "david 1506794778202-cad84cf45f1d" "lea 1438761681033-6461ffad8d80" \
 "noemie 1580489944761-15a19d654956" "paul 1519085360753-af0119f7cbe7"; do set -- $x; dl "p-$1" "$2" "$P"; done
