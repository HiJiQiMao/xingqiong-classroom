"""Pack three Cycles illustrations at a time to allow file: usage and canvas exports."""
import sys, os, base64, json
from pathlib import Path
src = Path(os.environ['ART'])
root = Path('public/subjects/panels')
root.mkdir(exist_ok=True,parents=True)
# Shift pins to the closest uncovered part of a prop when foreground geometry or a text label lies over its origin.
adjust={(16,2,'mark'):(437,215),(16,0,'pin'):(283,155),(15,1,'notebook'):(602,330),(15,1,'pencil'):(414,400),(14,2,'beans'):(473,391),(14,2,'bowl'):(627,429),(11,2,'smile'):(366,338),(11,2,'pear'):(296,201),(10,2,'island'):(209,294),(10,2,'waves'):(434,377),(10,1,'island'):(364,302),(12,2,'pencil'):(502,489),(13,2,'bookshelf'):(320,45),(13,2,'stack'):(564,414),(5,1,'flower'):(292,301),(3,0,'calf'):(652,321),(3,2,'calf'):(640,327),(3,1,'calf'):(746,389),(8,0,'branch'):(199,330),(8,0,'bee'):(361,221),(18,2,'title'):(653,344),(2,0,'name'):(78,410),(17,2,'message'):(593,251),(17,2,'time'):(380,334)}
for book in map(int,sys.argv[1:] or range(20)):
    target=root/f'{book:02d}.js'
    previous=json.loads(target.read_text(encoding="utf8").strip().split(",",1)[1][:-2]) if target.exists() else []
    frames=[]
    for part in range(3):
        prefix=src/f'page-{book:02d}-{part}'
        spots=json.loads(prefix.with_suffix('.json').read_text())
        if book==19 and part==0:spots[0][:2]=['red baton','红色接力棒']
        if book==13 and part==2:
            spots[0][:2]=['bookshelf','书架'];spots[1][:2]=['stack','一摞书']
        for spot in spots:spot[2:]=adjust.get((book,part,spot[0]),spot[2:])
        assert len(spots)==3 and all(25<x<875 and 24<y<496 for en,zh,x,y in spots), (prefix,spots)
        image='data:image/webp;base64,'+base64.b64encode(prefix.with_suffix('.webp').read_bytes()).decode('ascii')
        frames.append(dict(src=image,spots=spots))
        if previous and 'audio' in previous[part]:
            audio=previous[part]['audio']
            if any(spot[0] not in audio for spot in spots):
                raise ValueError(f'Update recorded vocabulary before replacing {prefix}')
            frames[-1]['audio']=audio
    target.write_text(f'window.OrbitPanels({book},'+json.dumps(frames,separators=(',',':'),ensure_ascii=False)+');\n', encoding='utf8')
