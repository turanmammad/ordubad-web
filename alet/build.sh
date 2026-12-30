cd /home/claude/ordubad; cp /home/claude/bak2/data/{bld,poi}.txt data/; (cd /home/claude; python3 yol.py|tail -1); python3 /home/claude/own.py | grep -v çıxdı | head -${1:-3}; python3 /home/claude/clear.py; python3 /home/claude/rects.py|tail -1; base64 -w0 data/bld.bin > data/blk.txt; grep -c "^H" data/own.txt
python3 /home/claude/roads_open.py | tail -2
sed -i 's/^Ordubad uşaq bağçası|e|-443|152/Ordubad uşaq bağçası|e|-577|72/' /home/claude/ordubad/data/poi.txt

sed -i '/^Ramil Studio (foto)/d;/^Kafe, restoran|c|-214|20/d' /home/claude/ordubad/data/poi.txt
sed -i 's/^İcra nümayəndəliyi|g|-35|-67/İcra nümayəndəliyi|o|-25|-78/' /home/claude/ordubad/data/poi.txt
sed -i '/^İcra nümayəndəliyi|/d' /home/claude/ordubad/data/poi.txt
