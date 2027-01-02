// Only descriptive data lives here. A plan may name a mode in this list,
// never an external image, shader, formula or an arbitrary module to load.
export const halls=[
 {name:'自然探索馆',caption:'从海面到雪线',cover:'water',ids:['geo-25','geoPlus-6','geo-22','geo-26']},
 {name:'微观生命馆',caption:'细胞与视觉',cover:'cell',ids:['bio-0','physics-15']},
 {name:'仿真实验室',caption:'在现场做实验',cover:'sub',ids:['physics-31','physics-27','chem-31','chem-8']},
 {name:'生活数学馆',caption:'海上测角与喷泉',cover:'harbour',ids:['math-6','math-7']},
 {name:'沉浸英语馆',caption:'跟着故事学英语',cover:'bee1',ids:['english-8','english-3','english-17','english-5','english-14','english-12']}
]
const scene=(image,lead,hint,stops,modes,extra=[])=>({image,lead,hint,stops,modes,assets:[image,...extra]})
export const fields={
 'geo-25':scene('water','跟随一滴水，从海面出发。','沿水路拖动，或点选旅程中的一站',
  [['蒸发',.096],['输送',.30],['降水',.5],['汇流',.7],['入海',.934]],['全程','追踪']),
 'geoPlus-6':scene('karst','看一颗水滴，怎样建起一根石柱。','上下拖动改变沉积进程',
  [['初始',0],['初生',.23],['生长',.67],['相接',1]],['洞厅','滴水特写'],['calcite']),
 'geo-22':scene('summit','登上雪线，记录沿途气温。','沿山坡拖动，观察海拔和温度',
  [['阔叶林',0],['针叶林',.2],['草甸',.4],['裸岩',.6],['冰雪',.8]],['登山','温度剖面']),
 'geo-26':scene('tide','同一座码头，月相怎样改变潮差？','左右拖动切换月相，比较高潮和低潮水痕',
  [['朔',0],['上弦',.25],['望',.5],['下弦',.75]],['水痕','潮差曲线']),
 'bio-0':scene('cell','给紫洋葱表皮换一滴外液。','左右拖动改变外液浓度，看细胞壁内侧',
  [['较稀',.1],['平衡',.5],['较浓',.76],['更浓',1]],['显微视野','细胞特写']),
 'physics-15':scene('vision','让远方的钟楼重新清晰。','左右拖动调节凹透镜，比较远处细节',
  [['未矫正',0],['部分矫正',.5],['恰好矫正',1]],['远眺','对照镜']),
 'physics-31':scene('reef','潜入珊瑚海，亲手给潜艇压载。','外观可旋转，压载舱可上下拖动调水位',
  [['上浮',.15],['悬浮',.5],['下沉',.875]],['外观','压载舱','受力']),
 'physics-27':scene('depth','把探头送进湖底，读出水的压强。','上下拖动探头，改变水下深度',
  [['水面',0],['浅水',.25],['半米',.5],['一米',1]],['探测','压强曲线'],['probe']),
 'chem-31':scene('crystal','透过微距镜，观察晶体怎样长大。','左右拖动改变降温进度',
  [['饱和',0],['晶核',.22],['长大',.61],['晶簇',1]],['结晶模拟','微距参考'],['dish']),
 'chem-8':scene('soda','松开瓶盖，寻找气泡从哪里冒出。','向上拖动瓶盖，观察二氧化碳逸出',
  [['密封',0],['松盖',.22],['打开',.65],['释放',1]],['全瓶','气泡特写']),
 'math-6':scene('coast','站在船上看两座灯塔，量出夹角。','拖动航图上的船，或左右滑动海面',
  [['长弧',.75],['短弧',.25],['灯塔 A',30/360],['灯塔 B',150/360]],['船上','俯视测角'],['beacon','bow']),
 'math-7':scene('garden','平移一束水，看它落在哪里。','左右拖动喷泉，平移整条抛物线',
  [['左移',1/6],['居中',.5],['右移',5/6]],['喷泉','坐标系'])
}
export const storyKeys={8:'bee',3:'ele',17:'orb',5:'pine',14:'bean',12:'dawn'}
export const narratives={
 'english-8':'从一粒花粉到一颗苹果。',
 'english-3':'听懂小象模仿妈妈的那一刻。',
 'english-17':'等一封跨越太空的回信。',
 'english-5':'走过白色花海，到松林尽头寻找湖泊。',
 'english-14':'一株豆藤，让两座花园有了联系。',
 'english-12':'折返的山路上，藏着一道彩虹。'
}
export const fieldFor=id=>Object.hasOwn(fields,id)?fields[id]:null
export function fieldMode(id,index){
 const config=fieldFor(id)
 return config&&Number.isInteger(index)&&index>=0&&index<config.modes.length?index:0
}
export const mediaName=key=>'field-'+key+'.webp'
export const hallByCourse=new Map(halls.flatMap(h=>h.ids.map(id=>[id,h])))
export function fieldCover(id){
 if(!hallByCourse.has(id))return null
 const key={'physics-31':'sub','math-6':'harbour','math-7':'fountain'}[id]
 return key||fieldFor(id)?.image||storyKeys[Number(id.split('-')[1])]+'1'
}
