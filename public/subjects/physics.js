// Every row has its own prompt, prediction test and control. Indices follow the subject manifest.
;(() => {
  const rows = `
水为何再次翻滚|90 ℃ 的水也能沸腾吗？|保持水温，降低液面上方气压，观察气泡。|90 ℃ 时水的饱和蒸气压约为 70 kPa。外压降到这一水平，在有汽化核的条件下就可以沸腾。|高山上水的沸点通常怎样？|降低|升高|不变|外界气压|100 kPa|60 kPa
从非零刻度量长度|尺子前端磨损了，还能用吗？|读出两端位置，用右端示数减去左端示数。|长度等于两端的位置差。对毫米刻度尺，读数通常还要估读一位。|左端 2.00 cm，右端 6.30 cm，长度是多少？|4.30 cm|6.30 cm|8.30 cm|右端位置|3 cm|9 cm
小车跑得有多快|同样跑 2 米，用时长意味着什么？|调整全程用时，比较小车到达终点的节奏。|平均速度的大小在这里用路程除以用时求得。全程平均值不能说明小车每一刻的速度。|2 米用时 4 秒，平均速率是多少？|0.5 m/s|2 m/s|8 m/s|全程用时|1 s|5 s
钟在响，声音去哪了|罩内空气减少，罩外还能听见铃声吗？|比较振铃与声波示意，忽略底座传声。|钟仍在振动，稀薄的空气传声效果较弱。理想真空中，声波无法传播。|抽到理想真空时，哪件事仍可发生？|铃锤振动|真空传声|声速变为光速|罩内空气|真空|正常
钢尺的高低音|伸出桌沿的尺子越长，音调怎样变？|保持钢尺和初始振幅相同，对比摆动快慢。|伸出越长，钢尺振动的频率越低，音调越低。画面采用慢动作。|想让音调更高，应怎样改变伸出长度？|缩短|加长|只增大振幅|伸出长度|10 cm|25 cm
液柱里的温度|零下刻度应从哪里开始数？|移动液面，先定位零刻线，再向上或向下读。|示意温度计每小格为 1 ℃。读数时视线应与液柱顶端齐平。|液柱在零刻线下方第 6 格，读数是？|−6 ℃|6 ℃|0 ℃|温度|−10 ℃|30 ℃
冰在吸热，温度呢|冰水混合时为何出现水平线？|让加热进度通过平台，观察相态与温度。|在标准大气压下，纯冰熔化时吸热，温度维持在 0 ℃，全部熔化后水温才继续上升。|平台期间吸收的能量主要用于什么？|改变物态|升高温度|减少内能|加热进度|冰|液态水
水温曲线的平台|继续加热，沸水会一直升温吗？|沿加热曲线移动，找出持续产生大气泡的阶段。|标准大气压下，纯水沸腾时持续吸热并汽化，水温约保持在 100 ℃。|沸腾时，水要维持汽化还需什么条件？|持续吸热|持续降温|停止供热|加热进度|初始|沸腾中
穿过针孔的箭头|像为什么上下颠倒？|改变光屏到小孔的距离，追踪箭头两端的光线。|光在均匀介质中沿直线传播。来自物体两端的光在孔处交叉，光屏越远，像越大。|固定物和孔，光屏距离加倍，像高怎样变？|变为两倍|变为一半|方向变正|屏距|10 cm|30 cm
镜面上的对称光路|反射角应从哪条线量起？|让入射光靠近法线，观察另一侧的光线。|入射角和反射角都从法线量起。镜面反射时两角相等。|光线与镜面夹角为 30°，反射角是？|60°|30°|90°|入射角|0°|75°
镜后有多远|人靠近镜面时，像会变大吗？|改变物距，比较左右两支箭头的高度和位置。|平面镜成等大的虚像，物与像到镜面的距离相等，连线垂直于镜面。|向镜面靠近 1 m，人与像的间距减少多少？|2 m|1 m|0.5 m|物距|0.5 m|3 m
水下光线的拐点|从空气进入水，光向哪边偏？|增大入射角，对照法线两侧的夹角。|水的折射率约为 1.33。光从空气斜射入水时向法线偏折，垂直入射时方向不变。|从空气斜射入水，哪个角更小？|折射角|入射角|两角总相等|入射角|0°|75°
白光的颜色谱|棱镜为什么能把白光展开？|拉远接收屏，比较红光与紫光的落点。|普通玻璃对不同颜色的光折射率不同，紫光通常比红光偏折更多。图示只比较出射方向。|棱镜底边向下时，哪种光更靠近底边一侧？|紫光|红光|各色完全重合|接收屏距离|近|远
平行光的会合点|焦距改变时，会合点如何移动？|拖动焦距，跟踪三束平行主轴的光。|在近轴条件下，凸透镜使平行于主光轴的光线会聚于另一侧的焦点。|短焦距透镜的会聚本领怎样？|较强|较弱|等于零|焦距|6 cm|18 cm
追踪凸透镜的实像|物体移近透镜，清晰的屏应移向哪里？|固定焦距 10 cm，在焦点外改变物距。|薄透镜满足 1/f = 1/u + 1/v。物距从远处向焦点减小时，实像变大，像距增大。|物距为两倍焦距时，像的大小如何？|与物等大|一定缩小|一定放大|物距|15 cm|30 cm
把焦点移回视网膜|近视眼看远处时，光先在哪里会聚？|逐渐加强凹透镜补偿，观察眼内会聚点。|近视眼看远物时，平行光会聚在视网膜前。合适的凹透镜能让入眼光线先发散一些。|矫正近视用哪类透镜？|凹透镜|凸透镜|平面镜|矫正程度|未矫正|恰好矫正
天平如何找平衡|等臂天平哪边会下沉？|左盘放 60 g 物体，改变右盘砝码质量。|在已调平的等臂天平上，忽略游码，左右质量相等时力矩平衡。倾斜幅度仅示意。|右盘只有 40 g 砝码，哪端会下沉？|左端|右端|保持水平|右盘质量|20 g|100 g
图线斜率与密度|相同材料切去一半，密度变了吗？|取铝的密度 2.7 g/cm³，读取质量与体积。|均匀物质在相同状态下，质量与体积成正比。以体积为横轴、质量为纵轴，斜率为密度。|体积为 10 cm³ 的铝块质量约为？|27 g|2.7 g|270 g|体积|0 cm³|20 cm³
石块挤走多少水|不规则石块怎样测体积？|量筒原有 40 mL 水，观察石块完全浸没后的水面。|石块不吸水且无气泡附着，水不溢出时，液面示数之差就是石块体积。|水面从 40 升至 55 mL，石块体积是？|15 cm³|55 cm³|95 cm³|石块体积|5 cm³|35 cm³
磁铁改变球的路径|侧向的力能改变运动方向吗？|改变磁铁吸引作用，比较运动轨迹与原直线。|靠近铁球的磁铁可以隔空施力，改变速度方向。弯曲轨迹只表示偏转趋势。|铁球轨迹弯曲，说明什么发生了变化？|运动方向|铁球质量|铁球材料|吸引作用|无|较强
弹簧上的力刻度|拉力增加，指针移动多少？|在量程内调节拉力，比较等量增力的位移。|测力计调零后，在弹性限度内，弹簧的伸长量与拉力成正比。|2 N 拉长 4 cm，3 N 拉长多少？|6 cm|8 cm|2 cm|拉力|0 N|5 N
钩码有多重|质量与重力能直接画等号吗？|在同一地点添加钩码，取 g = 10 N/kg。|重力 G = mg，质量用千克表示，重力用牛顿表示。静止时测力计示数等于钩码重力。|200 g 钩码的重力约为？|2 N|20 N|200 N|钩码质量|0 g|500 g
小车能滑多远|撤去推力，小车为什么慢下来？|初速为 4 m/s，比较不同阻力下前 4 s 的运动。|忽略其他水平力，阻力使车减速。水平合力为零时，小车保持匀速直线运动。|阻力变为零后，运动的小车会怎样？|保持原速度|立刻停止|不断加速|减速度大小|0 m/s²|2 m/s²
拔河绳上的拉力|相反的两个力一定平衡吗？|固定向左 5 N 的力，调节同一直线上的右拉力。|同一物体上两个力大小相等、方向相反且作用在同一直线上时，物体处于平衡状态。|若右拉力为 8 N，合力怎样？|向右 3 N|向左 3 N|向右 13 N|右拉力|0 N|10 N
滑动中的摩擦|接触面相同，压得更紧会怎样？|木块向右滑动，保持滑动摩擦因数为 0.3。|简化模型中滑动摩擦力 f = μN，方向与相对滑动方向相反。|支持力增至两倍，摩擦力怎样变化？|增至两倍|减为一半|始终不变|支持力|5 N|25 N
两股推力怎样合成|同向和反向的力如何合成？|保持第一个力向右 4 N，向左的力记作负值。|取右为正，同一直线上的合力是各力带符号的和。负号表示向左。|第二个力向左 6 N，合力是多少？|向左 2 N|向右 10 N|向右 2 N|第二个力|−8 N|8 N
海绵上的压痕|把同一块砖竖起来，为何压痕更深？|压力固定为 20 N，改变受力面积。|压强 p = F/S。同一压力集中在更小面积上，压强增大。压痕只示意趋势。|面积增至四倍，压强变为原来的多少？|四分之一|四倍|二分之一|受力面积|20 cm²|100 cm²
潜入水下看压强|同一杯水，底部为什么受压更大？|向下移动探头，只计算水产生的压强。|静止水中 p = ρgh，深度从自由液面向下量。本课取水的密度 1000 kg/m³，g = 10 N/kg。|深度 0.3 m 时，水产生的压强为？|3 kPa|30 kPa|0.3 kPa|深度|0 m|1 m
气压托起液柱|大气压减小，真空管内液柱怎样变？|在虚拟气压计中改变外压，观察竖直高度差。|忽略液体蒸气压，外界气压与液柱压强平衡。标准大气压约支撑 760 mm 高的汞柱。|同种液体中，气压减半时液柱高度差如何变化？|减半|不变|加倍|外界气压|0.5 atm|1 atm
浸入越多，浮力越大吗|木块逐渐入水，排水体积和浮力怎样联系？|改变水中物体的浸入比例，取总体积 1 L。|浮力随排水体积增加而增大。完全浸没后继续下移，在密度均匀的水中浮力不变。取 g = 10 N/kg。|完全浸入 1 L 时，浮力约为多少？|10 N|1 N|100 N|浸入比例|0%|100%
排开液体的重量|换一种液体，浮力和排液重力还相等吗？|保持排液体积为 1 L，比较两条等长的力标记。|阿基米德原理给出 F浮 = ρ液gV排。这里取 g = 10 N/kg，体积固定时两力同时随密度变化。|同一物体完全浸没，哪种液体的浮力最大？|浓盐水|清水|轻油|密度|800 kg/m³|1200 kg/m³
潜艇的升降开关|潜艇完全浸没时，靠什么改变浮沉？|固定排水质量 100 t，调整压载水改变总质量。|完全浸没时排水体积近似不变，进水增加重力，排水减小重力。图中只比较竖直合力。|总质量为 105 t，静止释放后将如何？|开始下沉|开始上浮|悬浮不动|总质量|80 t|120 t
浮在液面上的刻度|密度计在哪种液体里露出更多？|改变液体密度，比较浸入体积。|同一支密度计漂浮时浮力等于重力，密度越大，所需排液体积越小，所以密度计上浮。|从清水换到浓盐水，浸入体积怎样变？|减小|增大|不变|液体密度|800 kg/m³|1200 kg/m³
速度翻倍的代价|小车速度增加一倍，动能增长几倍？|保持质量 2 kg，比较不同速度对应的动能。|动能 Eₖ = mv²/2，质量固定时与速度的平方成正比。|速度变为三倍，动能变为多少倍？|9 倍|3 倍|6 倍|小车速度|0 m/s|5 m/s
摆球的能量账本|摆到最低点时哪种能量最大？|沿摆动路径移动，观察动能与势能条。|忽略阻力，以最低点为零势能面，机械能守恒。摆球在两端速度为零，在最低点动能最大。|到最高点时，摆球的动能是多少？|零|总能量的一半|等于总能量|摆角|−40°|40°
用距离换力|杠杆右侧移动到哪里才能平衡？|左端 6 N 作用在 2 m 处，右端 4 N，改变右力臂。|相反方向的转动效果抵消时，F₁l₁ = F₂l₂。力臂是支点到力的作用线的垂直距离。|平衡时右力臂为多少？|3 m|2 m|1 m|右力臂|1 m|5 m
秤砣的位置就是刻度|物体越重，秤砣应往哪里移动？|忽略秤杆自重，秤砣 1 kg，挂物点距支点 10 cm。|保持秤杆水平时，物体质量与秤砣到支点距离成正比。图示给出每次平衡所需的质量。|秤砣距支点 40 cm 时，被测质量为？|4 kg|0.25 kg|40 kg|秤砣距离|10 cm|50 cm
两种滑轮的代价|省一半力，绳子要多拉多少？|比较提起同一 40 N 重物时两种装置的绳长变化。|忽略绳重、滑轮重和摩擦。定滑轮改变施力方向，动滑轮由两段竖直绳承担重力。|用动滑轮把重物提起 1 m，绳端移动多少？|2 m|1 m|0.5 m|提升高度|0 m|1 m
滑轮组中的额外功|额外功越多，机械效率会怎样？|保持有用功 60 J，改变额外功。|总功等于有用功与额外功之和，机械效率是有用功除以总功。|额外功为 20 J 时，机械效率为？|75%|25%|33%|额外功|0 J|60 J
同样加热，谁先升温|水和油各 1 kg，吸收相同热量，谁升温多？|比较两种液体的温升，忽略散热。|温升 ΔT = Q/(mc)。水和油的比热容分别取 4.2 和 2.1 kJ/(kg·℃)，油的温升为水的两倍。|各吸收 42 kJ，水升温多少？|10 ℃|20 ℃|42 ℃|吸收热量|0 kJ|84 kJ
气体的自发混合|隔板移走后，粒子只向一个方向跑吗？|跟踪两种颜色粒子跨越中线的情况。|粒子不断做无规则运动。大量粒子混合后，浓度趋于均匀，微观运动仍在继续。|宏观浓度均匀后，分子怎样运动？|仍无规则运动|全部静止|只沿直线同向运动|混合阶段|刚撤隔板|充分混合
活塞压下的瞬间|隔热气缸里的空气也能升温吗？|压下活塞，观察粒子运动的变化。|快速压缩时来不及与外界显著交换热量，活塞对气体做功，理想气体内能增加、温度升高。|能量通过哪种方式进入气体？|做功|吸收水分|质量减少|压缩程度|初态|压缩后
活塞的四次行程|一个循环中哪一步把内能转化为机械能？|移动曲轴角度，观察活塞的方向和气门开闭。|理想四冲程汽油机依次经历吸气、压缩、做功、排气，曲轴转两圈完成一个循环。|一个循环中有几个做功冲程？|1 个|2 个|4 个|曲轴转角|0°|720°
金属箔为何分开|带电量增加，箔片夹角如何变化？|让两片箔同带负电或正电，比较不同条件下的张角。|同种电荷相互排斥，箔片分开。夹角变化只作定性示意，不能仅凭张角判断电荷正负。|只看箔片分开能否确定带正电？|不能|一定带正电|一定带负电|相对电荷量|负电 100%|正电 100%
断开的电路与被旁路的灯|灯不亮是否总意味着没有电流？|在三种虚拟连接间切换，分别看灯与干路。|断路使电流为零。电源被低阻导线短接时，灯两端电压很小，干路电流可能很大。只在模型中比较。|哪种情况可能让干路电流过大？|电源短路|开关断开|移去所有导线|电路状态|断路|短路
电流有几条路|两只相同电阻换接法，电流如何变？|把 6 V 电源上的两只 6 Ω 电阻从串联改为并联。|串联等效电阻 12 Ω，并联为 3 Ω。电压一定时总电阻减小，电源输出电流增大。|并联时电源电流是多少？|2 A|1 A|0.5 A|连接方式|串联|并联
让电流穿过表头|电流表应串进哪条支路？|改变灯的等效电阻，读取串联表的示数。|理想电流表电阻为零，应串联接入待测支路。图中电源电压为 6 V。|电阻为 12 Ω 时，表的示数为？|0.5 A|2 A|72 A|负载电阻|3 Ω|15 Ω
节点前后的电流|分流以后干路电流去了哪里？|一条支路电流为 0.5 A，改变另一条支路。|稳定电流下，流入节点的总电流等于流出的总电流。干路电流等于各支路电流之和。|两条支路分别为 0.5 A、0.8 A，干路为？|1.3 A|0.3 A|0.65 A|第二支路电流|0 A|1 A
两个接点间的读数|为什么电压表可以跨接在电阻两端？|改变 10 Ω 电阻两端电压，对照电路电流。|电压表测量两点间电势差，理想电压表电阻无穷大，表所在支路中没有电流。|电阻两端为 5 V 时，电压表示数是？|5 V|0 V|0.5 V|电源电压|0 V|10 V
串联时怎样分压|6 V 的电源怎样分给两只电阻？|第一只固定为 6 Ω，改变第二只的阻值。|串联各处电流相等，由 U = IR 得电压与电阻成正比，各段电压之和等于总电压。|第二只为 12 Ω，分得多少电压？|4 V|3 V|2 V|第二只电阻|3 Ω|15 Ω
导线变长以后|把同种电阻丝的长度增加一倍会怎样？|材料、温度、横截面积不变，每米电阻为 2 Ω。|均匀导线的电阻 R = ρL/S。在其他条件不变时，电阻与导线长度成正比。|3 m 电阻丝的阻值为？|6 Ω|1.5 Ω|2 Ω|导线长度|1 m|5 m
滑片控制哪一段|滑片移动怎样改变电路电流？|观察接入长度，电源 6 V，串联保护电阻 5 Ω。|滑动变阻器通过改变接入电阻丝的长度调节阻值。模型中接入越长，总电阻越大。|接入 10 Ω 时，电路电流为？|0.4 A|0.6 A|1.2 A|接入阻值|0 Ω|20 Ω
调光时能量去了哪里|旋钮调暗后，灯消耗的功率如何变化？|改变串联电阻，灯等效为 6 Ω，电源 6 V。|灯的功率 P = I²R灯。串联电阻增大会减小电流，部分电能还在串联电阻上转化为内能。|串联 6 Ω 后灯的功率变为原来的多少？|四分之一|二分之一|两倍|调光电阻|0 Ω|12 Ω
电压和电流的斜率|电压翻倍，电流是否也翻倍？|保持 5 Ω 电阻温度不变，改变电压。|欧姆定律 I = U/R。在以电压为横轴的图上，斜率等于电阻的倒数。|电压为 8 V，电流是多少？|1.6 A|0.625 A|40 A|电压|0 V|10 V
气敏元件的分压信号|气敏电阻减小时，定值电阻电压怎样变化？|模拟传感器阻值，和 10 Ω 电阻串联接入 6 V。|传感器阻值减小，串联电流增大，定值电阻两端的电压升高。本模型不换算实际浓度。|哪个元件的电压随传感器电阻减小而升高？|定值电阻|传感器|理想电源|气敏电阻|2 Ω|22 Ω
用两次读数求未知电阻|为何要同时读电压表和电流表？|找到非零电流，计算同一时刻 U 与 I 的比值。|伏安法用 R = U/I 求待测电阻。理想模型忽略电表影响，取多组数据可检查比值的一致性。|若读到 3 V、0.5 A，电阻为？|6 Ω|1.5 Ω|0.17 Ω|电压|1 V|5 V
并联电阻的总阻值|并一条新支路，总阻值为什么会变小？|第一支路 6 Ω，电源 6 V，调节另一支路。|并联总电流等于各路电流之和，因此 1/R总 = 1/R₁ + 1/R₂，总阻值小于任一支路。|两个 6 Ω 电阻并联，总阻值为？|3 Ω|6 Ω|12 Ω|第二支路阻值|2 Ω|18 Ω
灯泡的实际功率|电压降低时，亮度为什么明显下降？|在额定电压 6 V 以内改变电压，灯丝近似为 12 Ω。|功率 P = UI。若灯丝电阻近似不变，功率与电压平方成正比。真实灯丝电阻随温度改变。|在此模型中 6 V 时功率是多少？|3 W|6 W|12 W|灯端电压|0 V|6 V
相同电流下的发热|通电时间相同，哪段电阻丝放热多？|保持电流 2 A，通电 10 s，改变电阻。|焦耳定律 Q = I²Rt。在电流、时间相同时，电阻越大，产生热量越多。|5 Ω 电阻产生多少热量？|200 J|100 J|20 J|电阻|1 Ω|9 Ω
细导线为什么会发热|同一段金属丝中，电流略增会怎样？|固定 2 Ω，比较 5 s 内产生的热量。|电阻和通电时间固定时，热量与电流平方成正比。颜色仅表示相对发热量。|电流增至三倍，发热量增至多少倍？|9 倍|6 倍|3 倍|电流|0 A|4 A
磁针绘出的弧线|沿磁体外侧移动，小磁针会怎样转？|沿上方曲线移动磁针，观察 N 端与曲线切线的关系。|磁体外部磁感线从 N 极指向 S 极。磁针静止时，北端沿所在位置的磁场切线方向。|磁体外部磁感线从哪一极出发？|N 极|S 极|两个极同时出发|磁针位置|N 极附近|S 极附近
线圈也有南北极|电流反向，磁极是否跟着反向？|在相同绕向下反转电流，观察线圈两端。|用右手四指沿线圈中电流方向弯曲，大拇指所指为螺线管的 N 极。|只反转电流后怎么变？|两极互换|磁性必然消失|两极均变 N 极|电流方向|正向|反向
小电流控制大开关|控制线圈何时能吸合衔铁？|增大线圈电流，注意右侧独立电路的灯。|控制电流增大使电磁铁吸力增强。超过弹簧阻力后触点闭合，工作电路导通。阈值取示例值。|两个回路靠什么传递控制作用？|电磁吸力|电荷直接穿过绝缘层|光的折射|控制电流|0 mA|100 mA
电动机为何不停在半圈|转过半圈后，线圈中的电流应如何变化？|使线圈连续转过一周，观察电流符号。|直流电动机的换向器每半周改变一次线圈电流方向，使力矩在越过平衡位置后仍能维持原转向。|每转一周换向几次？|两次|一次|四次|线圈角度|0°|360°
切割磁感线的方向|把导体的运动方向反过来，电流会怎样？|让闭合回路的导体棒向左、停止、再向右。|导体棒垂直切割磁感线时，动生电动势大小为 BLv。反向运动会改变感应电流方向。|棒停住且磁场不变时，电流怎样？|为零|达到最大|保持原值|棒的速度|−2 m/s|2 m/s
点距里藏着速度|相邻点的时间固定，速度怎样读？|相邻计数点间隔 0.1 s，改变点距。|纸带上两点之间的平均速度大小等于点距除以时间间隔。相等时间里点距越大，平均速度越大。|相隔 4 cm 对应的平均速度是？|0.4 m/s|4 m/s|40 m/s|相邻点距|1 cm|5 cm
两个测力计互相拉|主动拉的一端示数会更大吗？|改变拉力，观察两端力箭头。|相互作用的一对力大小相等、方向相反，分别作用于两个物体上，不能在一个物体上抵消。|相互作用力作用在何处？|两个不同物体|同一物体|只在主动端|拉力大小|0 N|8 N
点迹从密到疏|相同时间内位移增长相同，说明什么？|小车从静止出发，改变加速度，比较每 0.2 s 的点距。|匀加速直线运动相邻相等时间内的位移之差为 aΔt²。初速度为零时位移与时间平方成正比。|连续三段等时位移之比为？|1∶3∶5|1∶2∶3|1∶1∶1|加速度|0.5 m/s²|2.5 m/s²
弹簧的劲度系数|从力和伸长量怎样求出弹簧的硬度？|在弹性限度内逐渐拉长，读取力的示数。|胡克定律 F = kx，x 是相对原长的形变量。以米为单位时，图线斜率的单位是 N/m。|伸长 5 cm 对应 10 N，劲度系数为？|200 N/m|2 N/m|0.5 N/m|伸长量|0 cm|10 cm
自由落体的时间刻度|下落时间加倍，距离是否也加倍？|从静止释放，取 g = 10 m/s²，观察等时点迹。|忽略空气阻力，下落位移 h = gt²/2，速度 v = gt。位移随时间平方增长。|下落 2 秒，距离为？|20 m|10 m|40 m|下落时间|0 s|2 s
刚好要滑动的时刻|手的拉力越来越大，摩擦力一直增加吗？|缓慢加力，找出最大静摩擦力，比较滑动阶段。|物体静止时静摩擦力随外力调整。模型取最大静摩擦力 6 N，滑动摩擦力 4 N。|拉力为 5 N 且物体静止，摩擦力多大？|5 N|4 N|6 N|水平拉力|0 N|10 N
斜拉的合力|两股相等的拉力，夹角越大合力越大吗？|两股力各为 5 N，转动方向，观察平行四边形对角线。|以两个分力为邻边作平行四边形，同起点对角线表示合力。等大分力的合力沿角平分线。|夹角 120° 时合力大小是？|5 N|10 N|0 N|分力夹角|0°|180°
相同推力，不同质量|保持 6 N 合力，换一辆更重的小车会怎样？|依次选择 1、2、3 kg，比较加速度。|牛顿第二定律 a = F合/m。合力固定时，加速度与质量成反比。|质量为 3 kg 时加速度是？|2 m/s²|6 m/s²|18 m/s²|小车质量|1 kg|4 kg
并排小车的位移比|只量路程，可以比较加速度吗？|两车由静止同时出发，经历 2 s，甲车加速度固定 1 m/s²。|两车均从静止开始做匀加速直线运动，时间相同，位移之比等于加速度之比。|乙车位移为甲车两倍，其加速度是？|2 m/s²|0.5 m/s²|4 m/s²|乙车加速度|0.5 m/s²|2.5 m/s²
同一高度的两颗球|一颗水平抛出，另一颗释放，谁先落地？|从 5 m 高处同时开始，取 g = 10 m/s²，改变水平速度。|忽略空气阻力，两球竖直初速度都为零且加速度相同，同时落地。|平抛初速加倍，落地时间如何变化？|不变|加倍|减半|水平初速|2 m/s|10 m/s
等时照片里的平抛|小球向下加速，水平速度也变大吗？|查看每隔 0.2 s 拍下的落点，取 g = 10 m/s²。|忽略空气阻力，水平方向合力为零，水平位移 x = v₀t。等时间隔的水平位移相同。|相邻点的水平距离为 1 m，水平速度是？|5 m/s|0.2 m/s|1 m/s|水平初速|2 m/s|10 m/s
转得越快，拉力多大|转盘角速度增大，向心力怎样变？|保持质量 1 kg、半径 1 m，比较指向圆心的箭头。|匀速圆周运动需要指向圆心的合力，F = mω²r。角速度加倍时向心力变为四倍。|角速度 3 rad/s 时向心力是？|9 N|3 N|6 N|角速度|1 rad/s|4 rad/s
落体的两种能量|物体下降时，重力势能减少了多少？|1 kg 物体从 10 m 高静止下落，取 g = 10 m/s²。|忽略空气阻力，重力势能减少量等于动能增加量。以地面作零势能面，总机械能为 100 J。|还剩 4 m 高度时，动能多大？|60 J|40 J|100 J|已下落距离|0 m|10 m
变化的磁场与邻近线圈|原线圈电流恒定时，副线圈还有感应电流吗？|调节原线圈电流的变化率，比较指针偏转。|静止的两个线圈通过磁场耦合。原线圈电流变化会引起副线圈的磁通量变化，闭合回路中出现感应电流。|原电流保持不变，稳定后的副线圈电流是？|零|一直增加|恒为原电流|原电流变化率|负|正
电容器逐步充电|开关闭合后，电容器电压怎样接近电源电压？|电源 6 V，时间常数 RC = 1 s，沿时间轴移动。|电容器从零开始充电，电压 U = 6(1 − e⁻ᵗ) V，充电电流逐渐减小。这里 t 以秒计。|经过 1 s，电压约为？|3.8 V|6 V|0 V|充电时间|0 s|5 s
游标卡尺的对齐线|两条刻线对齐，怎样读出小数部分？|主尺读到 12 mm，找出十分度游标上对齐的刻线。|游标 10 格对应主尺 9 mm，每格相差 0.1 mm。主尺读数加对齐格数乘 0.1 mm 即为外径。|第 7 条线对齐，读数为？|12.7 mm|19 mm|12.07 mm|对齐格数|0|9
测微器里的半毫米|固定刻度露出半格，应该怎样相加？|固定刻度为 3.5 mm，旋转微分筒读取整格值。|螺距 0.5 mm，一圈 50 格，每格 0.01 mm。这里忽略零误差，停在整格上。|微分筒转过 23 格，总读数是多少？|3.730 mm|3.230 mm|3.523 mm|微分筒刻度|0 格|49 格
金属丝有多细|直径测量误差如何传到电阻率？|长度 1 m、电阻 2 Ω 保持不变，改变记录的直径。|由 ρ = Rπd²/(4L)，直径读数偏大，电阻率计算值也偏大。计算时要把毫米换成米。|直径误记为原来两倍，计算值会变成？|四倍|两倍|一半|直径读数|0.2 mm|1.0 mm
绕几圈再读尺|普通刻度尺能测出很细的丝吗？|让 20 匝细丝紧密平排，读出总宽度。|忽略丝的变形，直径等于总宽度除以匝数。累积测量降低一次读尺误差对直径的影响。|若总宽 8 mm，一匝直径是多少？|0.4 mm|2.5 mm|4 mm|20 匝总宽|4 mm|16 mm
多用表的一条共用刻度|同一指针位置，换量程后读数相同吗？|对照 0 至 100 的均匀表盘，读取 10 V 量程电压。|在线性直流电压挡，示数等于满量程值乘偏转比例。欧姆挡的非均匀刻度不适用这一算法。|指针指向 60 格，10 V 量程读多少？|6 V|60 V|0.6 V|偏转格数|0|100
直线里读出电源内阻|负载电流增大，路端电压为何下降？|沿 U–I 图移动，求纵截距与斜率。|电源模型 U = E − Ir，纵截距是电动势，斜率的绝对值是内阻。图中 E = 3 V，r = 1 Ω。|电流为 1.2 A，路端电压为？|1.8 V|3 V|4.2 V|电流|0 A|2 A
气垫导轨上的粘连|两车碰后粘在一起，速度怎样分配？|1 kg 甲车以不同速度撞向静止的 2 kg 乙车。|忽略碰撞期间的外力冲量，总动量守恒。两车粘连后共同速度为初速度的三分之一，动能减少。|碰前甲车为 6 m/s，碰后两车共速为？|2 m/s|3 m/s|6 m/s|甲车初速|1 m/s|7 m/s
用落点代替速度|两个等质量小球从同一高度平抛，射程为何能检验动量？|无碰撞的射程为 1 m，在理想守恒条件下比较碰后两球射程。|水平碰撞后两球从同一高度同时水平离开，飞行时间相等。质量相等时，动量守恒要求带符号的射程之和不变。|甲球碰后射程 0.3 m，乙球射程应为？|0.7 m|1.3 m|0.3 m|甲球射程|0 m|0.5 m
单摆测当地重力|怎样减少按秒表的反应误差？|改变摆长，读出 20 个周期的总时间。|小角度单摆 T = 2π√(L/g)，计多次完整振动再取平均可减小计时误差。模型取 g = 9.8 m/s²。|20 次用时 40 s，周期是？|2 s|0.5 s|40 s|摆长|0.25 m|1.25 m
玻璃砖中的平行出射线|出射方向为何与入射方向相同？|改变入射角，比较第一界面两侧的角度。|平行玻璃砖两侧介质均为空气，出射光与入射光平行。用插针法确定光路后，n ≈ sin i / sin r。|测得入射角 45°、折射角约 28°，折射率约为？|1.5|0.66|2.5|入射角|5°|65°
双缝亮纹的间隔|颜色改变时，相邻亮纹距离如何变？|双缝间距 0.5 mm，屏距 1 m，改变波长。|小角度下，相邻亮纹间距 Δx = Lλ/d。屏距和缝距不变，波长越长，条纹越疏。|波长 500 nm 时，间距约为？|1 mm|0.1 mm|10 mm|波长|400 nm|700 nm
磁场中的电子束|磁场增强，电子轨道怎样变化？|保持电子入射速率不变，速度垂直于匀强磁场。|洛伦兹力提供向心力，轨道半径 r = mv/(∣q∣B)。力始终垂直于速度，速率不变。|磁场加倍，半径怎么变？|减半|加倍|不变|磁感应强度|1 mT|4 mT
线圈如何抵抗变化|感应电流阻碍的是磁场还是磁通量的变化？|固定线圈，改变向里的磁通量变化率。|楞次定律描述感应电流磁场对原磁通量变化的阻碍。向里磁通量增加时，感应磁场向外。|向里的磁通量减小时，感应磁场方向是？|向里|向外|一定为零|向里磁通量变化率|负|正
磁通量改变的快慢|相同磁通量变化，耗时缩短意味着什么？|100 匝线圈，每匝磁通量改变 0.01 Wb，改变所用时间。|平均感应电动势大小为 N·∣ΔΦ∣/Δt。磁通量变化量相同，时间越短，电动势越大。|变化用时 0.5 s，平均电动势多大？|2 V|0.5 V|200 V|变化时间|0.1 s|1.1 s
电流不会立即归零|切断电源后，线圈电流为什么还能延续？|让原电流通过电阻形成闭合回路，观察衰减。|电感储存磁场能。理想 RL 衰减中，电流按指数规律下降，方向先保持不变。这里时间常数为 1 s。|衰减初期的自感作用怎样？|阻碍电流减小|立即反转电流|完全阻断电流|断电后时间|0 s|5 s
发电机的正负半周|转过半圈，感应电动势会怎样？|从磁通量最大的位置开始转，再切到图解比较正、负半周。|线圈在匀强磁场中匀速旋转，电动势与转角正弦成正比。转过半圈后，电动势反号。|从起点转到 90° 时，电动势大小如何？|最大|为零|最大值的一半|转角|0°|360°
线圈匝数与电压|怎样只用匝数比预测输出电压？|原线圈 100 匝、交流输入 12 V，调整副线圈匝数。|理想变压器的电压比等于匝数比。两线圈每匝感应电动势相同。|副线圈为 150 匝，输出电压为？|18 V|8 V|12 V|副线圈匝数|50|200
门边的磁性开关|门打开，磁体远离时指示灯如何响应？|移动磁体。本例让接点断开时亮起提示灯。|门关闭时磁体靠近，常开干簧管吸合。门打开后磁场减弱，干簧管释放，检测电路点亮提示灯。|关门时，示例中的干簧管怎样？|闭合|断开|始终不动|门缝|小|大
天暗后点亮一盏灯|光照下降，光敏电阻两端电压怎样变？|光敏元件与 10 kΩ 电阻串联，电源 6 V，改变光照。|光照变弱时，本例光敏元件电阻增大，分得的电压升高。超过 3 V 时控制器开灯。|两只电阻相等时，光敏元件分得多少？|3 V|6 V|0 V|相对光照|暗|亮
气体的等温曲线|气体体积缩小，压强一定升高吗？|保持气体物质的量和温度不变，调节容积。|一定质量理想气体等温变化时，pV 为常量。这里常量为 200 kPa·L。|体积为 4 L 时，压强为？|50 kPa|800 kPa|200 kPa|气体体积|1 L|5 L
一滴油铺成多薄|知道油的体积和铺开面积，怎样估计厚度？|假设油酸净体积为 0.01 mm³，调节单层油膜面积。|把油膜看作紧密排列的单分子层，d ≈ V/S 估算分子尺度。画面中的厚度被放大。|若面积 100 cm²，厚度约为？|1 nm|1 μm|1 mm|油膜面积|50 cm²|250 cm²
光电子的起跑线|能否靠增加低频光的强度让电子逸出？|用光子能量表示频率，跨过逸出功 2 eV。|在单光子模型下，能量低于逸出功没有光电子。超过阈值后，最大初动能为 hν − W。|光子能量 3.5 eV，最大初动能为？|1.5 eV|3.5 eV|5.5 eV|光子能量|1 eV|5 eV
放电的快慢由谁决定|只改变电阻，同一时刻剩下的电压会不同吗？|电容 100 μF，初始 6 V，比较放电 1 s 后的电压。|放电电压 U = U₀e^(−t/RC)。电阻增大，时间常数增大，放电变慢。|想延长放电时间应如何改变电阻？|增大|减小|短接两极|放电电阻|2 kΩ|30 kΩ
控制变量看加速度|同一辆车，合力增大后斜率如何？|小车总质量保持 2 kg，只改变水平合力。|加速度 a 与合力 F 成正比。以 F 为横轴、a 为纵轴，斜率等于质量的倒数。|合力 6 N 时，加速度多大？|3 m/s²|12 m/s²|6 m/s²|水平合力|0 N|10 N
能量守恒的偏差|实验里测得的动能为什么偏小？|势能减少 50 J，改变阻力消耗的能量。|阻力做负功使部分机械能转化为内能等。忽略其他误差时，势能减少量等于动能增量与损耗之和。|若损耗 6 J，动能增加多少？|44 J|50 J|56 J|阻力损耗|0 J|20 J
换一个高度水平抛出|初速不变时，射程怎样随高度改变？|水平初速 5 m/s，取 g = 10 m/s²，改变高度。|飞行时间由竖直运动决定，t = √(2h/g)。水平射程等于初速度乘时间，所以射程与高度平方根成正比。|高度变为四倍，射程变成几倍？|两倍|四倍|十六倍|抛出高度|1 m|9 m
同一转盘上的两个点|角速度相同时，半径更大的点需要更大的力吗？|小球质量 1 kg，角速度 2 rad/s，移动小球离轴距离。|各点角速度相同，线速度 v = ωr 随半径增大。保持质量和角速度不变时，向心力与半径成正比。|半径 0.5 m 时向心力是？|2 N|4 N|8 N|半径|0.25 m|1.25 m
被磁场拖慢的金属板|金属板有狭缝时，阻尼为何变小？|在变化磁通中比较完整金属板和开槽板。|金属板内的涡流产生阻碍相对运动的作用。开槽限制涡流回路，可降低磁阻尼。图示为定性比较。|哪种金属板通常更难摆动？|完整板|多缝板|两者总是相同|开槽数量|无|多
端电压不等于电动势|改变负载会改变内部电压损失吗？|电动势为 6 V、内阻 2 Ω，改变外接电阻。|回路电流 I = E/(R+r)，端电压 U = IR。外电阻增加时电流减小，内阻上的电压降减小。|外接 4 Ω 时端电压为？|4 V|6 V|2 V|外接电阻|2 Ω|10 Ω
直导线周围的圆环|电流方向反转后，磁针沿哪边偏？|俯视垂直屏幕的导线，改变带符号的电流。|右手拇指沿电流方向，其余四指弯曲的方向就是磁感线方向。正电流在本图中垂直屏幕向外。|电流向外时，磁场沿哪个方向？|逆时针|顺时针|径向向外|电流|−5 A|5 A
微粒的曲折足迹|布朗运动能否直接看见分子的轨迹？|观察放大的悬浮微粒，比较不同温度下的随机走动。|布朗运动是悬浮微粒受到周围分子不平衡碰撞产生的无规则运动。一般温度越高，运动越明显。轨迹是示意样本。|显微镜下直接跟踪的是什么？|悬浮微粒|单个水分子|整团水的流动|温度|较低|较高
`
    .trim()
    .split('\n')
    .map((x) => x.split('|'))
  const pi = Math.PI,
    D = pi / 180,
    { sin, cos, sqrt } = Math
  function draw(c, i, t, p, art) {
    p = p || 0
    const A = '#1064ea',
      B = '#c4630b',
      V = '#714edf',
      W = '#183457',
      G = '#00836d',
      R = '#de4059',
      faint = '#a3bbd4a3',
      dark = '#ffffff'
    c.lineCap = 'round'
    c.lineJoin = 'round'
    const n = (x) => String(+x.toFixed(3)),
      mix = (a, b) => a + (b - a) * t
    function path(points, color = A, w = 3, fill) {
      c.beginPath()
      points.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y)))
      if (fill) {
        c.closePath()
        c.fillStyle = fill
        c.fill()
      }
      if (w) {
        c.strokeStyle = color
        c.lineWidth = w
        c.stroke()
      }
    }
    function l(x, y, a, b, k = A, w = 3) {
      path(
        [
          [x, y],
          [a, b],
        ],
        k,
        w,
      )
    }
    function dash(...args) {
      c.setLineDash([8, 8])
      l(...args)
      c.setLineDash([])
    }
    function box(x, y, w, h, k, r = 8) {
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      c.fillStyle = k
      c.fill()
    }
    function o(x, y, r, k = A, w = 0) {
      c.beginPath()
      c.arc(x, y, r, 0, pi * 2)
      if (w) {
        c.strokeStyle = k
        c.lineWidth = w
        c.stroke()
      } else {
        c.fillStyle = k
        c.fill()
      }
    }
    function pearl(x, y, r, k = A) {
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.42, 0, x, y, r)
      g.addColorStop(0, '#fff')
      g.addColorStop(0.3, k)
      g.addColorStop(1, k + 'ce')
      c.shadowColor = '#1739692b'
      c.shadowBlur = 7
      o(x, y, r, g)
      c.shadowBlur = 0
    }
    function txt(s, x, y, k = W, h = 23, m = 780) {
      c.fillStyle = k
      c.font = `550 ${h}px -apple-system,"PingFang SC",sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(s, x, y, m)
    }
    function footer(s) {
      txt(s, 450, 461, W, 26)
      return s
    }
    function arrow(x, y, a, b, k = B, w = 4) {
      const u = Math.atan2(b - y, a - x),
        d = Math.min(15, Math.hypot(b - y, a - x) / 2)
      l(x, y, a, b, k, w)
      path(
        [
          [-0.5, 1],
          [0, 0],
          [0.5, 1],
        ].map(([angle, f]) => [a - f * d * cos(u + angle), b - f * d * sin(u + angle)]),
        k,
        w,
      )
    }
    const series = (count, fn) => Array.from({ length: count }, (_, j) => fn(j / (count - 1), j))
    // The graph follows precisely the same function as the numeric readout.
    function graph(lo, hi, fn, max, unit, formula, min = 0) {
      let x = i === 96 ? Math.round(mix(lo, hi)) : mix(lo, hi),
        y = fn(x),
        X = (a) => 140 + (615 * (a - lo)) / (hi - lo),
        Y = (b) => 374 - (262 * (b - min)) / (max - min),
        u = X(x),
        v = Y(y)
      txt(formula, 450, 55, V, 25)
      for (let j = 0; j < 5; j++) {
        let val = min + ((max - min) * j) / 4
        l(140, Y(val), 765, Y(val), faint, 1)
        txt(n(val), 86, Y(val), W, 20, 80)
      }
      for (let j = 0; j <= 4; j++) {
        let val = lo + ((hi - lo) * j) / 4
        txt(n(val), X(val), 402, W, 20)
        l(X(val), 112, X(val), 374, faint, 1)
      }
      arrow(140, 374, 140, 91, W, 2)
      arrow(140, Y(0), 781, Y(0), W, 2)
      txt(unit, 814, 105, A, 22, 138)
      const pts = series(121, (z) => [X(lo + z * (hi - lo)), Y(fn(lo + z * (hi - lo)))])
      const g = c.createLinearGradient(0, 105, 0, 374)
      g.addColorStop(0, A + '56')
      g.addColorStop(1, A + '04')
      path([[140, Y(0)], ...pts, [755, Y(0)]], A, 0, g)
      path(pts, A, 4)
      dash(140, v, u, v, B, 2)
      dash(u, v, u, 374, B, 2)
      o(u, v, 16 + 2 * sin(p * 3), B + '45')
      pearl(u, v, 10, B)
      const suffix = i === 78 || i === 92 ? ' (相对值)' : i === 6 ? '%' : rows[i][9].replace(/^[−\d.\s]+/, '')
      if (i === 92 || i === 78)
        return footer(
          `${rows[i][8]}${x > 0 ? '为正' : x < 0 ? '为负' : '为零'}   ·   ${i === 92 ? (x > 0 ? '感应场向外' : x < 0 ? '感应场向里' : '无感应场') : '感应电动势 ' + n(y) + ' (相对值)'}`,
        )
      if (i === 63) return footer(`转角 ${n(x)}°   ·   线圈电流${y > 0 ? '为正向' : '为反向'}`)
      return footer(`${rows[i][8]} ${n(x)} ${suffix}     →     ${n(y)} ${unit}`)
    }
    function bars(a, b, cap, labels, unit) {
      for (let j = 0; j < 2; j++) {
        const v = j ? b : a,
          k = j ? B : A,
          Y = 156 + j * 138
        txt(labels[j], 200, Y - 35, k, 24, 270)
        box(108, Y, 680, 36, '#e4eef9')
        if (v > 0) box(108, Y, (680 * v) / cap, 36, k)
        txt(`${n(v)} ${unit}`, 697, Y - 35, W, 25, 180)
      }
    }
    function water(x, y, w, bottom) {
      let g = c.createLinearGradient(0, y, 0, bottom)
      g.addColorStop(0, '#33b9ff59')
      g.addColorStop(1, '#3471e331')
      box(x, y, w, bottom - y, g)
      l(x, y, x + w, y, A)
      path(
        [
          [x, 87],
          [x, bottom],
          [x + w, bottom],
          [x + w, 87],
        ],
        W,
        5,
      )
    }
    function rulers(x, y, count, dx, labels = 5) {
      l(x, y, x + dx * count, y, W)
      for (let j = 0; j <= count; j++) {
        const a = x + dx * j
        l(a, y, a, y + (j % labels ? 13 : 26), W, 1.5)
        if (j % labels === 0) txt(j / labels, a, y + 48, W, 20)
      }
    }
    function cart(x, y, k) {
      box(x - 38, y - 33, 76, 34, k)
      for (const z of [-22, 22]) {
        o(x + z, y, 11, W)
        o(x + z, y, 6, dark)
      }
    }
    function magnetic(x, y, w, flip = false) {
      box(x, y, w / 2, 58, flip ? A : R)
      box(x + w / 2, y, w / 2, 58, flip ? R : A)
      txt(flip ? 'S' : 'N', x + w / 4, y + 30, dark)
      txt(flip ? 'N' : 'S', x + w * 0.75, y + 30, dark)
    }
    function switchLamp(on) {
      pearl(704, 234, 54, on ? B : '#5f718e')
      box(679, 285, 50, 30, W)
      if (on)
        for (let j = 0; j < 10; j++) {
          let a = (j - 2) * 0.48
          l(704 + cos(a) * 70, 234 - sin(a) * 70, 704 + cos(a) * 88, 234 - sin(a) * 88, B)
        }
      txt(on ? '亮' : '灭', 704, 360, on ? B : W)
    }
    // Millimetre markings, glass and anodised parts share a common visual scale.
    const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),frac=v=>v-Math.floor(v),tau=2*pi
    const num=(v,d=2)=>String(+v.toFixed(d)).replace('-','−')
    const sea='#0a7a87',blue='#0565d4',ink='#162d48',ash='#56718e',paper='#fff',amber='#b75607',coral='#cf3c40'
    const grad=(x,y,end,bottom,...list)=>{
      const g=c.createLinearGradient(x,y,end,bottom)
      list.forEach((s,j)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(j/(list.length-1),s));return g
    }
    const glint=(x,w,mid='#b2c6d9')=>grad(x,0,x+w,0,'#53647a','#a6bbce','#f7ffff',mid,'#dae8ee','#8b9baf','#3b4e65')
    const brass=(x,w)=>grad(x,0,x+w,0,'#84482d','#dd9358','#fff0b4','#dc8350','#75341d')
    function oval(x,y,w,h,color,edge,sw=1.4){
      c.beginPath();c.ellipse(x,y,Math.max(.01,w),Math.max(.01,h),0,0,tau)
      if(color){c.fillStyle=color;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=sw;c.stroke()}
    }
    function halo(x,y,w,h,color='#31567f49'){
      c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,.01,0,0,1)
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');o(0,0,1,g);c.restore()
    }
    function stamp(key,x,y,w,h){
      const im=art?.['apparatus-'+key]||art?.[key]
      if(!im?.width)return false
      const s=Math.min(w/im.width,h/im.height),a=im.width*s,b=im.height*s
      c.drawImage(im,x-a/2,y-b/2,a,b);return true
    }
    function handle(x,y,col=blue,r=8){
      o(x,y,r+7,col+'20');o(x,y,r+1.6,paper);o(x,y,r,col);o(x-r*.29,y-r*.36,r*.26,'#ffffff86')
    }
    function rail(x,y,end,z,k=blue,labels=4){
      l(x,y,end,y,'#d5e2ec',6);l(x,y,x+(end-x)*z,y,k,5)
      for(let j=0;j<=labels;j++){const X=x+j*(end-x)/labels;o(X,y,3.3,j/labels<=z?k:'#aabdcf')}
      handle(x+(end-x)*z,y,k,9)
    }
    function jewel(x,y,r,col=blue){
      const g=c.createRadialGradient(x-.36*r,y-.48*r,.012*r,x,y,r)
      g.addColorStop(0,'#fff');g.addColorStop(.26,col);g.addColorStop(.85,col);g.addColorStop(1,ink)
      o(x,y,r,g);oval(x-r*.26,y-r*.44,r*.35,r*.206,'#ffffff9c')
    }
    function bolt(x,y,r=5,angle=.6){
      o(x,y,r+1,'#263c50');o(x,y,r,glint(x-r,r*2));l(x-r*.74*cos(angle),y-r*.74*sin(angle),x+r*.74*cos(angle),y+r*.74*sin(angle),'#44586d',1.7)
    }
    function ring(x,y,r,a,b,col,w){c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    function badge(s,x,y,col=ink,w=183){txt(s,x,y,col,20,w)}
    function dial(x,y,r,val,lo,hi,marks,unit,col=coral){
      halo(x+4,y+8,r*1.24,r*1.22);o(x,y,r,glint(x-r,2*r));o(x,y,r-4,'#1a344b');o(x,y,r-7,paper)
      const at=z=>pi*(.75+1.5*z)
      ring(x,y,r*.824,at(0),at(1),'#c9d7e2',3)
      ring(x,y,r*.824,at(0),at(clamp((val-lo)/(hi-lo))),col,3)
      for(let j=0;j<=marks*5;j++){
        const a=at(j/(marks*5)),d=cos(a)*r,e=sin(a)*r,major=j%5===0,z=major?.70:.75
        l(x+d*.808,y+e*.808,x+z*d,y+z*e,ink,major?2:1)
        if(major)txt(num(lo+(hi-lo)*j/(marks*5)),x+d*.555,y+e*.555,ink,Math.min(19,r*.183),r*.312)
      }
      txt(unit,x,y+r*.389,ash,Math.min(18,r*.17),r*.784)
      const a=at(clamp((val-lo)/(hi-lo)))
      path([[-.143,-.04],[.771,0],[-.143,.04]].map(([u,v])=>[x+r*(u*cos(a)-v*sin(a)),y+r*(u*sin(a)+v*cos(a))]),col,0,col)
      o(x,y,r*.083,ink);o(x,y,r*.038,paper)
    }
    function drop(x,y,r){
      const g=c.createRadialGradient(x-.42*r,y-.6*r,.1*r,x,y,r)
      g.addColorStop(0,'#ffffffef');g.addColorStop(.5,'#7ad7f673');g.addColorStop(.85,'#b9e5f3ae');g.addColorStop(1,'#ffffff')
      oval(x,y,r,r,g,'#3c8faedd',.95);o(x-r*.34,y-r*.47,.24*r,paper)
    }
    function iceCube(x,y,r,k){
      if(r<.1)return
      c.save();c.translate(x,y);c.rotate(k)
      const edge='#b2e3f6',wall=grad(-r,-r,r,r,'#f5fdff','#bbdcf5','#68b6de','#ebf7ff')
      path([[-r,-.53*r],[-.5*r,-r],[r*.9,-r*.79],[r,.61*r],[r*.31,r],[-r,r*.87]],edge,1.3,wall)
      path([[-r,-.53*r],[r*.31,-.38*r],[.9*r,-.79*r],[-.5*r,-r]],'#fff',.81,'#ffffff8c')
      l(.32*r,-.38*r,.31*r,r,'#fff',.9)
      oval(-.39*r,.15*r,.196*r,.143*r,'#ffffff80');o(-.17*r,.39*r,.089*r,'#fff');c.restore()
    }
    function plate(x,y,r,z=t){
      const w=r+23,L=x-w,R=x+w
      halo(x,y+40,w*1.32,24,'#102a4c77')
      box(L+13,y+31,22,11,ink,4);box(R-35,y+31,22,11,ink,4)
      box(L,y,w*2,37,glint(L,w*2,'#c7d7e4'),8)
      box(L+6,y+6,w*2-12,25,'#172d46',6)
      for(let j=0;j<10;j++)box(L+19+6*j,y+14,4,10,j<Math.round(z*10)?j<7?'#46ceef':'#ff9669':'#3a5268',1)
      const X=R-28,Y=y+18,a=pi*(.75+1.5*z)
      o(X,Y,14,glint(X-15,30));o(X,Y,10.9,blue);l(X+3*cos(a),Y+3*sin(a),X+9*cos(a),Y+9*sin(a),paper,2.5)
      box(L+6,y-5,2*w-12,9,grad(0,y-5,0,y+4,'#97acbc','#273346'),4)
      box(L+11,y-8,2*w-22,4,'#ff7452',2)
    }
    // The liquid level is measured from the flat bottom, never from the ellipse.
    function vessel(x,top,bottom,r,z,col='#24a5df',content,scale=true){
      const a=x-r,b=x+r,h=bottom-top,s=bottom-z*(h-5),d=r*.098
      const outline=()=>{c.beginPath();c.moveTo(a,top);c.lineTo(a+3,bottom-8);c.bezierCurveTo(a+3,bottom+d,b-4,bottom+d,b-3,bottom-8);c.lineTo(b,top)}
      halo(x,bottom+d*.5,r*1.26,17,'#29526a61');oval(x,top,r+3,d*1.18,'#eef8fb80','#7597af',2)
      c.save();outline();c.clip();box(a,top-d,r*2,h+d*2,grad(a,0,b,0,'#20698838','#fdfeff13','#c9e3f256','#f7fdff54','#2e77982c'),0)
      if(z>.001){
        box(a,s,2*r,bottom-s+2*d,grad(0,s,0,bottom,col+'4a',col+'87',col+'c4'),0)
        oval(x,s,r-4,d,col+'59','#ffffffcf',2);oval(x,bottom-.51*d,r-5,d,'#2667832a')
      }
      content?.(s)
      box(a,top-d,2*r,h+2*d,grad(a,0,b,0,'#163d5a9e',[.037,'#458aa84b'],[.066,'#fff9'],[.096,'#fff2'],[.123,'#fcffff00'],[.16,'#ffffffe6'],[.217,'#ffffff12'],[.77,'#fff0'],[.88,'#fffb'],[.927,'#d1edff14'],[.968,'#38648271'],'#1227369d'),0)
      if(scale)for(let j=0;j<16;j++){const y=bottom-23-j*(h-50)/15;l(x+r*.357,y,x+r*(j%5?.49:.61),y,'#244e68b7',j%5?1:2)}
      c.restore();outline();c.strokeStyle='#5b8098';c.lineWidth=1.75;c.stroke()
      oval(x,bottom-5,r-3,d*.917,null,'#effbffb8',2);oval(x,top,r+4,d*1.22,null,'#31546da8',1.6)
      l(a+r*.244,top+15,a+r*.244,top+h*.77,'#fff8',2.3)
    }
    function bellJar(x,y,r,bottom){
      const Q=x-r,E=x+r
      const trace=()=>{c.beginPath();c.moveTo(Q,bottom);c.lineTo(Q,y+r*.67);c.bezierCurveTo(Q,y-r*.24,E,y-r*.24,E,y+r*.67);c.lineTo(E,bottom)}
      trace();c.fillStyle=grad(Q,0,E,0,'#417d997e',[.038,'#b4ddef38'],[.109,'#ffffffdb'],[.149,'#d3edff06'],[.72,'#a4d6f214'],[.862,'#a0c0d72b'],[.901,'#ffffffd7'],[.93,'#fff1'],'#26587a75');c.fill()
      c.strokeStyle='#4e7084';c.lineWidth=2;c.stroke();box(Q-6,bottom-8,r*2+12,9,glint(Q-6,r*2+12),4)
      c.beginPath();c.moveTo(Q+12,y+.81*r);c.quadraticCurveTo(Q+9,y+.251*r,Q+.58*r,y+.101*r);c.strokeStyle='#ddf5ff';c.lineWidth=6;c.stroke()
    }
    function gauge(x,y1,y2,lo,hi,z,unit='℃',major=5,step=1){
      const w=24,Y=q=>y2-(y2-y1)*(q-lo)/(hi-lo),h=Y(z)
      halo(x,y2+23,54,18,'#2a426245');box(x-w/2,y1-23,w,y2-y1+50,glint(x-w/2,w),12)
      const fluid=grad(x-7,0,x+7,0,'#7e1222','#ff563c','#ef334b','#9d161b')
      box(x-7,y1-16,14,y2-y1+45,'#fce9df',7);box(x-7,h-1,14,y2+27-h,fluid,[2,2,7,7])
      o(x,y2+23,20,glint(x-20,40));jewel(x,y2+23,16,'#ea3245');l(x-3.51,y1-8,x-3.51,y2+7,'#fffc',1.7)
      for(let j=lo;j<=hi+.01;j+=step){const k=j%major===0,a=Y(j)
        l(x+17,a,x+(k?47:32),a,j===0?blue:ash,k?2.2:1.2)
        if(k)txt(num(j),x+74,a,j===0?blue:ink,18,42)
      }
      txt(unit,x+63,y1-32,ash,18,98);l(x-41,h,x-12,h,coral,2.5);handle(x-42,h,coral,6)
      return h
    }
    function stream(x,s,r,h,k){
      const count=Math.round(49*k)
      for(let j=0;j<count;j++){
        const z=frac(p*(.495+.149*frac(j*.517))+.397*j+.131),a=frac(j*.2381+.47)
        drop(x+r*(2*a-1)*.807+4*sin(7*z+j),s+(h-s)*(1-z),2.03+z*(3+5*frac(j*.617)))
      }
    }
    function plot(x,y,w,h,lo,hi,fn,breaks,axis='加热进度',v=t,color=blue){
      const X=z=>x+w*z,Y=z=>y+h*(1-(z-lo)/(hi-lo)),U=X(v),V=Y(fn(v))
      for(let j=0;j<=4;j++){
        const a=lo+(hi-lo)*j/4,b=Y(a)
        l(x,b,x+w,b,a===0?'#8ea6bb':'#dce7f0',a===0?1.8:1);txt(num(a,1),x-38,b,ash,18,61)
        l(X(j/4),y,X(j/4),y+h,'#dce7f0',1)
      }
      l(x,y-4,x,y+h,'#94abba',1.41);l(x,y+h,x+w,y+h,'#94abba',1.41)
      const data=breaks.map(z=>[X(z),Y(fn(z))]);c.setLineDash([7,6]);path(data,'#9ab3c7',2.3);c.setLineDash([])
      const points=breaks.filter(q=>q<v).map(q=>[X(q),Y(fn(q))]);points.push([U,V])
      if(points.length>1){
        path([[x,y+h],...points,[U,y+h]],null,0,grad(0,y,0,y+h,color+'3a',color+'04'));path(points,color,4.51)
      }
      dash(U,y,U,y+h+9,amber,1.66);handle(U,V,amber,8)
      txt(i===99?'1 L':'0',x,y+h+32,ash,18);txt(axis,x+w*.473,y+h+32,ash,19,w*.64);txt(i===99?'5 L':'100%',x+w-11,y+h+32,ash,18)
    }
    function heatTrace(ice){
      const level=clamp(2*t-.5),fn=ice?q=>Math.min(0,40*q-10)+Math.max(0,40*q-30):q=>Math.min(100,20+110*q)
      const temp=fn(t),active=t>=8/11,x=200,y=346,r=104,phase=ice?level===0?'冰':level===1?'液态水':'冰水共存':active?'持续沸腾':'水温上升'
      plate(x,y+12,r)
      box(x-6,69,12,231,glint(x-6,12));box(x-12,51,24,40,ink,6);box(x-8,58,16,17,blue,4)
      vessel(x,132,y,r,ice?.69*level:.714-.04*clamp((t-8/11)*11/3),'#25a0d9',s=>{
        if(ice){
          const k=Math.cbrt(1-level)
          for(let j=0;j<12;j++){
            const row=Math.floor(j/4),X=x-70+(j%4)*46+4*sin(j),Y=Math.min(y-(32+row*45)*k,s+(2.5-row)*44*k)
            iceCube(X,Y,22*k+.15*cos(j),.16*sin(j*1.73))
          }
        }else if(active)stream(x,s,r,y-9,.56+.44*clamp((t-8/11)*11/3))
        else if(t>.25)for(let j=0;j<10;j++)drop(x+(j-4.55)*17,y-11,1.2+t*frac(j*.419)*5)
      })
      if(!ice&&active)for(let j=0;j<7;j++){
        const a=frac(j*.37+p*.49);halo(x+63*sin(j*4+a*1.45),137-a*83,19+26*a,38,'#89bee43f')
      }
      txt(`${num(temp,1)} ℃`,x+96,67,coral,28,144)
      badge('温度 / ℃',458,70);badge(ice?'标准大气压':'101.3 kPa',765,70,ash)
      plot(448,117,373,237,ice?-10:20,ice?10:100,fn,ice?[0,.25,.75,1]:[0,8/11,1])
      return footer(`${num(temp,1)} ℃   ·   ${phase}   ·   ${ice?level>0&&level<1?'吸热，温度不变':level===1?'熔化结束':'还没有熔化':active?'吸热，水持续汽化':'尚未沸腾'}`)
    }
    function ray(X,Y,u,v,col,progress=.63,width=2.86){
      l(X,Y,u,v,col+'1c',width*4.25);l(X,Y,u,v,col+'42',width*1.87);l(X,Y,u,v,col,width)
      const d=Math.hypot(u-X,v-Y)
      if(progress&&d>31){
        const a=(u-X)/d,b=(v-Y)/d,r=11,U=X+(u-X)*progress,V=Y+(v-Y)*progress
        path([[U+a*r,V+b*r],[U-a*r*.57-b*r*.48,V-b*r*.57+a*r*.48],[U-a*r*.57+b*r*.48,V-b*r*.57-a*r*.48]],col,0,col)
      }
    }
    function opticalRail(bottom,holders,lo=77,hi=824){
      halo((lo+hi)/2,bottom+29,(hi-lo)*.568,23,'#1b385666')
      for(let x of [lo+41,hi-41]){box(x-32,bottom+1,64,29,glint(x-32,64),5);box(x-34,bottom+25,68,9,ink,3)}
      box(lo,bottom,hi-lo,18,grad(0,bottom,0,bottom+18,'#91acbf','#f7ffff','#bacbdb','#41566a'),5)
      for(let j=0;j<=90;j++){const x=lo+8+(hi-lo-16)*j/90;l(x,bottom+2,x,bottom+(j%5?6:11),ash,1.05)}
      for(const [x,y,k] of holders){
        if(y<bottom-12)box(x-4,y,8,bottom-y,glint(x-4,8),1)
        box(x-14,bottom-37,28,32,glint(x-14,28),4);box(x-25,bottom-18,50,24,k||ink,6);bolt(x,bottom-5,6)
      }
    }
    function lightSource(x,y,k=0,width=102){
      c.save();c.translate(x,y);c.rotate(k)
      if(!stamp('laser',-width/2,0,width,width/2)){
        box(-width,-14,width-23,28,grad(0,-14,0,14,'#003c71','#4b8dc4','#12355c'),4);box(-29,-10,28,20,glint(-29,28),3)
      }
      c.restore()
    }
    function glassLens(x,y,rx,h,concave=false){
      const q=concave?-1:1,r=concave?rx+6:4
      c.beginPath();c.moveTo(x-r,y-h);c.lineTo(x+r,y-h);c.quadraticCurveTo(x+r+q*2*rx,y,x+r,y+h);c.lineTo(x-r,y+h);c.quadraticCurveTo(x-r-q*2*rx,y,x-r,y-h);c.closePath()
      c.fillStyle=grad(x-rx-7,0,x+rx+7,0,'#3481a5bb','#72cce979','#e4faffae','#80c2de5f','#3184a2cf');c.fill();c.lineWidth=1.8;c.strokeStyle='#245f86';c.stroke()
      for(let s of [-1,1])box(x-r-1,y+h*s-3,2*r+2,6,glint(x-r,2*r),2)
    }
    function screenAt(x,top,end){
      box(x-8,top,16,end-top,glint(x-8,16),3);box(x-9,top+3,5,end-top-6,'#b0c9d7',2)
      for(let y of [top,end])box(x-11,y-3,22,6,ink,3)
    }
    function pointer(x,start,end,k=blue,w=9){
      const dir=Math.sign(end-start),a=Math.min(Math.abs(end-start)*.42,w*2.3)
      if(!dir)return
      l(x,start,x,end-dir*(a-.92),k,w)
      path([[x,end],[x+w*1.237,end-dir*a],[x-w*1.237,end-dir*a]],k,.52,k)
      l(x-w*.227,start,x-w*.227,end-dir*a,'#ffffff75',w*.2)
    }
    function wavelength(nm){
      const palette=['#8341ff','#3a64ff','#1493ff','#00e4d3','#40e773','#beef17','#ffdd30','#ff9621','#ff5426','#ff2534','#e6162f']
      const q=clamp((nm-400)/30,0,10),j=Math.min(9,Math.floor(q))
      return '#'+[1,3,5].map(s=>Math.round(parseInt(palette[j].slice(s,s+2),16)*(1-q+j)+parseInt(palette[j+1].slice(s,s+2),16)*(q-j)).toString(16).padStart(2,'0')).join('')
    }
    function optometry(){
      const gap=.931,retina=.85,eye=-.629,f=1.087,L=retina-eye,d=1/f-1/L,power=t*d/(1-gap*d),gain=1+gap*power,slope=gain/f-power,F=eye+gain/slope
      const X=q=>580+q*174,Y=229,at=X(-1.56),x=X(eye),h=174
      halo(X(.01),Y+181,198,20,'#632c232c')
      if(!stamp('eye',X(.12),Y,2.788*h,2.22*h)){
        o(X(0),Y,173,'#e7edef');o(X(0),Y,150,'#89cdeca6');glassLens(x,Y,26,80)
      }
      opticalRail(385,[[at,336],[95,278]],49,365)
      box(76,Y-56,37,112,glint(76,37),6);box(82,Y-54,29,108,ink,6)
      dash(109,Y,X(.869),Y,ash,1.14)
      if(t>0)glassLens(at,Y,3+23*t,109,true)
      else {dash(at,Y-103,at,Y+101,'#5c9cbf8e',1.2);box(at-13,Y+93,26,17,ink,4)}
      for(const j of [-1,0,1]){
        const height=j*.126,k=height*slope,b=k*F,u=(k*b+sqrt((1+k*k)*retina*retina-b*b))/(1+k*k),v=b-k*u
        const c0=j===0?'#087aa7':'#e4581e',a=Y-h*height,e=Y-h*height*gain
        box(104,a-6,17,12,brass(104,17),2);ray(121,a,at,a,c0,.54,2.58);ray(at,a,x,e,c0,.453,2.43);ray(x,e,X(u),Y-v*h,c0,.43,2.38)
        o(X(u),Y-v*h,3.28,c0)
      }
      handle(X(F),Y,sea,6);handle(at,Y+109,blue,7)
      txt(t?'凹透镜':'空镜架',at,76,blue,23);txt('平行光',132,139,ink,22)
      path([[x,156],[x-13,99],[x-13,86]],ash,1.42);txt('晶状体',x-13,60,ink,20)
      path([[X(.805),Y+43],[763,261],[811,261]],ash,1.42);txt('视网膜',805,291,ink,21)
      txt('焦点',X(F)-14,Y-71,sea,21);l(X(F)-12,Y-52,X(F),Y-10,sea,1.36)
      return footer(`${t===0?'未矫正':t>=1?'恰好矫正':'矫正 '+num(100*t,0)+'%'}   ·   ${t>=1?'焦点落在视网膜上':'焦点在视网膜前'}`)
    }
    function refraction(){
      const reflect=i===9,slab=i===89,rad=(slab?5+60*t:75*t)*D,ratio=reflect?1:slab?1.5:1.33,b=Math.asin(sin(rad)/ratio)
      const x=slab?382:448,y=slab?206:reflect?323:252,depth=slab?79:157,R=slab?122:reflect?172:145
      const f=x-R*sin(rad),e=y-R*cos(rad),xx=x+(slab?depth*Math.tan(b):R*sin(b)),yy=y+(slab?depth:(reflect?-1:1)*R*cos(b))
      if(reflect){
        box(79,y,745,21,grad(0,y,0,y+21,'#cdebf6','#80a3bd','#425975'),4)
        for(let j=0;j<30;j++)l(81+j*24,y+17,99+j*24,y+4,'#fff9',2)
        txt('平面镜',458,385,ash,21)
      }else{
        box(75,y,749,depth,grad(0,y,0,y+depth,'#53bfdf33','#9fd8ed4e','#379aca73'),3)
        if(slab){l(76,y+depth,824,y+depth,'#418aae',2);l(77,y+depth-4,822,y+depth-4,paper,2)}
        else for(let j=0;j<54;j++)l(91+13.45*j,y+5,95+13.45*j,y+5,'#fff9',1.48)
        txt(slab?'玻璃砖   n ≈ 1.50':'水   n ≈ 1.33',202,y+41,sea,20)
      }
      l(75,y,824,y,reflect?'#356280':'#097f98',2)
      const U=slab?154:reflect?243:203
      for(let j=-90;j<=90;j++){
        const a=j*D,k=j%10===0,h=k?11:j%5===0?7:3
        l(x+U*sin(a),y-U*cos(a),x+(U-h)*sin(a),y-(U-h)*cos(a),k?'#587790':'#bdcedd',k?1.6:.95)
      }
      dash(x,y-U-11,x,reflect?y+15:slab?y+depth+17:y+157,ash,1.55)
      if(slab)dash(xx,yy-72,xx,yy+124,ash,1.33)
      lightSource(f,e,pi/2-rad,slab?58:72)
      ray(f,e,x,y,'#e2691b',.48,3.3);ray(x,y,xx,yy,blue,.52,3.16)
      if(slab){const tt=123;ray(xx,yy,xx+tt*sin(rad),yy+tt*cos(rad),blue,.566,3.12)}
      if(rad<.0001&&reflect)ray(x,y-R,x,y,'#e2691b',.229,1.37)
      if(rad>.0001){ring(x,y,64,-pi/2-rad,-pi/2,amber,2.75);ring(x,y,53,reflect?-pi/2:pi/2-b,reflect?-pi/2+b:pi/2,blue,2.72)}
      handle(f,e,amber,6);o(x,y,5.5,ink);o(x,y,2.2,paper)
      txt(`入射 ${num(rad/D,1)}°`,148,63,amber,23);txt(`${reflect?'反射':'折射'} ${num(b/D,1)}°`,733,63,blue,23)
      txt('法线',x+49,y-U-14,ash,18)
      if(slab)txt('出射光平行于入射光',710,386,blue,20)
      return footer(`入射角 ${num(rad/D,1)}°   ·   ${reflect?'反射角':'折射角'} ${num(b/D,1)}°${slab?'   ·   出射角 '+num(rad/D,1)+'°':''}`)
    }
    // Precision rail. The marker at the centre of the chassis is the reference
    // point for both timing gates, regardless of the length of the vehicle.
    function testTrack(y,spanM,x0=130,x1=770,marks=true){
      const left=x0-83,len=x1-x0+166,right=left+len
      halo(450,y+34,419,19,'#24477561')
      for(const x of [left+46,right-46]){box(x-22,y+22,44,12,ink,4);box(x-25,y+28,50,7,'#253c59',3)}
      box(left,y,len,27,grad(0,y,0,y+26,'#61768d','#f6ffff','#9cabb9','#394962','#29405c'),5)
      l(left+11,y+17,right-11,y+17,'#182b3f',6);l(left+13,y+18,right-13,y+18,'#677a94',1.2)
      for(const x of [left+9,right-9]){box(x-11,y-19,22,47,glint(x-11,22),4);bolt(x,y+15,4)}
      const steps=spanM===16?8:spanM===3?6:spanM===2?4:spanM
      for(let j=0;j<=steps*10;j++){
        const a=x0+j*(x1-x0)/(10*steps),m=j%10===0
        l(a,y+3,a,y+(m?12:j%5===0?9:6),m?'#1e3553':'#6d8494',m?1.9:1.16)
        if(m&&marks)txt(num(j*spanM/(steps*10))+(j===steps*10?' m':''),a,y+53,ash,18,56)
      }
    }
    function rolling(x,y,w,orange=false,air=false,mass=0){
      const h=w*361/743,rise=air?.58*h:h,top=y-rise
      halo(x,y+1,.65*w,8,'#1426418c')
      c.save()
      if(air){c.beginPath();c.rect(x-w/2,top,w,rise-4);c.clip()}
      if(!stamp(orange?'cart-orange':'cart',x,top+h/2,w,h))cart(x,y-16,orange?amber:blue)
      c.restore()
      if(air){box(x-w*.422,y-7,w*.844,5,glint(x-w*.422,w*.844),2);l(x-w*.42,y-1,x+w*.42,y-1,'#11b2bc',2)}
      if(mass){
        const r=w*.225
        for(let j=0;j<mass;j++){
          const hi=Math.min(mass-j,1)*11,base=top+8-11*j
          box(x-r,base-hi,2*r,hi+1,brass(x-r,2*r),1.5);oval(x,base-hi,r,4,'#fcc871','#ae6f30',1.3)
        }
      }
    }
    function timingGate(x,y,on){
      const top=y-118
      box(x-9,top,18,y-top,glint(x-9,18),6)
      for(const z of [y-26,y-17])box(x-13,z,26,7,brass(x-13,26),2)
      box(x-18,top-12,36,41,ink,7);box(x-16,top-11,32,33,'#354a61',6)
      jewel(x,top+6,10,on?'#00dbad':'#a3b7c9');if(on)halo(x,top+6,26,26,'#17ffd450')
      dash(x,top+29,x,y,on?sea:ash,2)
    }
    function carts(){
      const experiment=trial(i,t),u=experiment.at(p),pair=i===73,brake=i===22,coast=i===2,impact=i===86,force=i===72||i===103
      const size=pair?5:brake?16:coast?2:impact?7:3,start=130,length=640,at=x=>start+length*x/size
      const position=at(u.x),base=pair?174:impact?215:243
      const blueprints=pair?[base,base+148]:[base]
      for(const [j,y] of blueprints.entries()){
        const x=j?at(u.y):position,k=j?amber:blue
        if(brake||coast){timingGate(start,y,u.time>0);timingGate(770,y,u.x>=size-1e-7)}
        testTrack(y,size,130,770,!pair||!!j)
        if(!impact)l(start,y+17,x,y+17,j?'#ffa444':'#36c4ff',4)
        if(impact){
          const span=1.2*length/size,b=at(u.y),boundary=at(2.96+.6)
          dash(boundary,82,boundary,y+13,u.hit?sea:'#829fb4',1.66)
          rolling(position,y,span,false,true,1);rolling(b,y,span,true,true,2)
          if(u.hit)arrow(position,133,position+u.w*30,133,sea,5)
          else arrow(position,133,position+u.initial*30,133,blue,5)
          txt('1 kg',position,101,blue,19);txt('2 kg',b,101,amber,19)
        }else{
          const width=pair?126:154
          rolling(x,y,width,!!j,false,force?u.m:0)
          path([[x-6,y+29],[x+6,y+29],[x,y+37]],k,1.4,k)
          if(pair){
            const ly=y-86
            txt(`${j?'乙':'甲'}   ${num(j?u.y:u.x)} m`,x,ly,k,21,118)
          }else if(force){
            const ly=99,left=x>649?x-u.F*11:x
            if(u.F>0)arrow(left,ly,left+u.F*11,ly,coral,5)
          }else if(brake){
            if(u.v>1e-5)arrow(x-26,143,x-26+u.v*32,143,sea,4.5)
            if(!u.stopped&&u.a>1e-5)arrow(x,112,x-u.a*31,112,coral,4)
            else if(u.stopped)txt('已停止',x,121,coral,21,131)
          }else arrow(x-18,107,x-18+u.v*55,107,sea,4)
        }
      }
      const caption=impact?`动量 ${num(u.initial)} kg·m/s`:pair?'同一时刻出发':brake?'初速 4 m/s':coast?'两次过门相距 2 米':`质量 ${num(u.m)} kg`
      const right=impact?`动能 ${num(u.kinetic,3)} J`:pair?`乙的加速度为甲的 ${num(u.a)} 倍`:brake?'撤去推力':coast?'匀速通过':`水平合力 ${num(u.F)} N`
      txt(caption,210,42,ink,22,352);txt(right,672,42,impact?amber:force?coral:sea,22,363)
      if(impact){
        const e=u.initial*u.initial/2,w0=367*u.kinetic/e
        txt(u.hit?'粘连后':'碰撞前',127,307,ink,21);box(222,299,367,16,'#ffb357',8);box(222,299,w0,16,sea,8)
        txt(`损失 ${num(u.loss,3)} J`,717,307,amber,20,192)
      }else if(!pair){
        const s=coast?`走过 ${num(u.x)} m`:brake?`4 秒内 ${num(u.end)} m`: `移动 ${num(u.x)} m`
        txt(s,232,344,blue,22);txt(`速度 ${num(u.v)} m/s`,664,344,sea,22)
      }
      const title=({2:'全程用时',22:'减速度',72:'小车质量',73:'乙车加速度',86:'甲车初速',103:'水平合力'})[i]
      const val=({2:`${num(u.duration)} s`,22:`${num(2*t)} m/s²`,72:`${num(1+3*t)} kg`,73:`${num(.5+2*t)} m/s²`,86:`${num(1+6*t)} m/s`,103:`${num(t*10)} N`})[i]
      txt(title,130,404,ink,21,158);rail(246,404,664,t,pair?amber:blue,4);txt(val,782,404,pair?amber:blue,22,154)
      return footer(u.reading)
    }
    function flight(){
      const u=trial(i,t).at(p),pair=i===87,variable=i===105,two=i===74||pair
      const bottom=382,unit=variable?32.4:pair?350:54,X=variable?213:pair?266:208,top=bottom-u.h*unit,peak=bottom-(variable?9:pair?.8:5)*unit
      const width=variable?7:pair?1:10,finish=X+width*unit
      const point=(r,f)=>[X+unit*r*f,top+unit*u.h*f*f]
      halo((finish+X-40)/2,bottom+22,(finish-X)/2+155,29)
      for(let j=0;j<=5;j++){
        const y=top+j*(bottom-top)/5
        l(X+12,y,finish+33,y,'#d4e3ef8f',1.18)
      }
      const edge=X-113,P=finish+53
      box(edge,bottom+6,P-edge,19,grad(0,bottom+6,0,bottom+25,'#92aabd','#f0f9ff','#92a8be','#2f435a'),4)
      for(const x of [edge+22,P-22]){bolt(x,bottom+16,4);box(x-15,bottom+25,30,6,ink,2)}
      box(X-83,peak-26,17,bottom-peak+32,glint(X-83,17),4)
      const hMax=variable?9:pair?.8:5,n=variable?9:pair?4:5
      for(let j=0;j<=5*n;j++){
        const y=bottom-j*(bottom-peak)/(5*n)
        l(X-85,y,X-85+(j%5?6:12),y,'#435b72',1.4)
        if(j%5===0)txt(num(hMax*j/(5*n)),X-110,y,ash,16,43)
      }
      txt('高 / m',X-105,peak-43,ash,18)
      box(X-97,bottom-8,45,14,glint(X-97,45),4)
      box(X-98,top-13,64,40,grad(0,top-10,0,top+29,'#41516b','#203651','#0d1b2a'),5)
      box(X-66,top-11,50,23,grad(0,top-10,0,top+12,'#6b7e93','#f6f9ff','#66798e','#172535'),4)
      for(const x of [X-47,X-27])box(x,top-13,6,27,glint(x,6),2)
      if(variable)handle(X-75,top);else bolt(X-78,top+7,9)
      for(let j=0;j<=(pair?10:width);j++){
        const x=X+j*unit*(pair?.1:1)
        l(x,bottom+6,x,bottom+18,'#43516c',1.5)
        if(j%2===0)txt(num(pair?j*.1:j)+(j===(variable?6:10)?' m':''),x,bottom+46,ash,18,59)
      }
      if(pair){
        c.setLineDash([5,5]);path(series(61,f=>point(1,f)),ash,1.7);c.setLineDash([])
        txt('无碰撞射程 1 m',731,247,ash,20,185);dash(701,266,finish,bottom-5,ash,1.5)
      }
      if(two&&u.f>0){const [x,y]=point(u.range,u.f),[other]=point(u.other,u.f);dash(other,y,x,y,sea,2)}
      for(let j=two?1:0;j>=0;j--){
        const r=j?u.other:u.range,col=j?'#ea791a':blue,landing=X+unit*r
        c.setLineDash([6,7]);path(series(72,k=>point(r,k)),col+'a0',2.25);c.setLineDash([])
        if(u.f>0)path(series(62,k=>point(r,k*u.f)),col,3.21)
        if(!variable)for(let k=0;k<=5;k++){
          const [x,y]=point(r,k/5);o(x,y,5.35,paper);o(x,y,4.56,col,k/5>u.f?1.93:0)
          if(i===75){l(x,y+7,x,bottom+5,'#689dc6aa',1.6);o(x,bottom+4,3.25,blue)}
        }
        oval(landing,bottom+5,19,4,col+'33',col,1.9)
        const [x,y]=point(r,u.f)
        halo(x,bottom+4,25,6);jewel(x,y,11.7,col)
        if(pair&&!j)handle(landing,bottom+5,blue,7)
      }
      if(variable){
        const x0=541,x1=796,y0=337,y1=127,xy=f=>[x0+(x1-x0)*f,y0-(y0-y1)*Math.sqrt(f)]
        for(let j=1;j<=3;j++)l(x0,y0-70*j,x1,y0-70*j,'#d3e2f1',1)
        arrow(x0,y0,x1+17,y0,ash,1.9);arrow(x0,y0,x0,y1-22,ash,1.9)
        txt('射程 / m',547,81,blue,18);txt('高度 / m',780,388,ash,19)
        path(series(152,f=>xy(f*f)),blue,3.5)
        const [x,y]=xy(u.h/9);dash(x,y,x,y0,blue,1.6);dash(x,y,x0,y,blue,1.6);handle(x,y,blue)
        txt(num(u.range),x0-32,y,blue,19,54);txt(num(u.h),x,y0+20,ink,18)
        txt(`初速 5 m/s　 ·　 计时 ${num(u.time,3)} s`,351,39,ink,24,441)
      }else{
        const label=pair?'甲球射程':'水平初速',value=pair?`${num(u.range)} m`:`${num(u.v)} m/s`
        txt(label,243,45,ink,21,132);rail(338,45,651,t,blue,5);txt(value,750,45,blue,23,150)
        if(!pair)arrow(X,top-24,X+u.v*21,top-24,sea,4)
        if(i===74)txt('每 0.2 秒标记一次',678,121,ash,20,243)
        if(i===75)txt('水平投影等间距',692,122,ash,19,235)
      }
      return footer(u.reading)
    }
    // A measured graph uses its own units on each axis. The dot and crosshair
    // follow the analytic function, even between the polyline vertices.
    function calibrated(x,y,w,h,x0,x1,y0,y1,fn,units,v=t,col=blue,nx=4,ny=4){
      const X=f=>x+w*f,Y=a=>y+h*(1-(a-y0)/(y1-y0)),xy=f=>[X(f),Y(fn(x0+(x1-x0)*f))]
      for(let j=0;j<=ny;j++){
        const a=y0+(y1-y0)*j/ny,b=Y(a)
        l(x,b,x+w,b,a===0?'#8ba1b8':'#dce6ef',a===0?1.9:1);txt(num(a),x-35,b,ash,17,58)
      }
      for(let j=0;j<=nx;j++){
        const a=X(j/nx)
        l(a,y,a,y+h,'#dbe6f0',1);txt(num(x0+(x1-x0)*j/nx),a,y+h+23,ash,17,w/nx*.94)
      }
      arrow(x,y+h,x,y-15,ash,1.9);arrow(x,y+h,x+w+14,y+h,ash,1.9)
      const points=series(141,xy),live=series(141,q=>xy(q*v)),[xx,yy]=xy(v)
      path(points,col+'77',2.3)
      if(v>0){path([[x,y+h],...live,[xx,y+h]],null,0,grad(0,y,0,y+h,col+'30',col+'02'));path(live,col,3.62)}
      dash(xx,yy,xx,y+h,amber,1.3);dash(x,yy,xx,yy,amber,1.3);handle(xx,yy,amber,8)
      txt(units[1],x+w*.41,y-37,ink,20,w);txt(units[0],x+w*.54,y+h+58,ash,18,w)
    }
    function kineticCart(){
      const u=trial(i,t).at(p),x=136+73*u.x
      txt('小车与载荷共 2 kg',289,52,ink,23)
      halo(290,276,261,19);box(47,245,488,26,grad(0,245,0,271,'#435b72','#effaff','#abbbcb','#2e405b'),5)
      for(const j of [65,517]){box(j-12,268,24,10,ink,3);bolt(j,259,5)}
      for(let j=0;j<=50;j++)l(136+j*7.3,251,136+j*7.3,251+(j%10===0?14:j%5===0?8:4),ink,1)
      l(136,266,x,266,blue,3.4);rolling(x,245,157,false,false,2)
      if(t>0){const right=x>376?x:x+u.v*25;arrow(right-u.v*25,125,right,125,sea,5)}
      txt(`走过 ${num(u.x)} m`,290,318,ash,22);rail(106,383,464,t,blue,5)
      txt('0',106,414,ash,18);txt('5 m/s',464,414,ash,18)
      calibrated(606,112,220,226,0,5,0,25,v=>v*v,['速度 / (m/s)','动能 / J'],t,blue,5,5)
      return footer(u.reading)
    }
    function tape(){
      const equal=i===65,d=equal?1+4*t:.5+2*t,N=equal?6:5,dt=equal?.1:.2,left=106,scale=equal?22.6:5.42
      const x=k=>left+scale*(equal?d*k:2*d*k*k)
      halo(197,194,189,29);path([[218,154],[367,154],[497,181],[332,181]],'#cddce8',1,'#f9f7eb')
      if(!stamp('ticker',200,114,289,178)){box(98,62,186,97,ink,14);box(117,87,154,43,glint(117,154),6)}
      const detail=equal?`点距 ${num(d)} cm`:`加速度 ${num(d)} m/s²`
      txt('计数点间隔 '+dt+' s',525,54,ash,21);txt(detail,627,103,ink,29)
      rail(421,166,792,t,blue,4)
      txt(equal?'1 cm':'0.5',421,197,ash,17);txt(equal?'5 cm':'2.5 m/s²',792,197,ash,17)
      const edge=49,top=248,len=808
      halo(458,335,428,34,'#3654744a');box(edge,top,len,88,grad(0,top,0,top+88,'#c0ac8f','#f2e8cd','#fff9ec','#fffef5','#f0e6d4','#c1ad91'),3)
      for(let j=0;j<43;j++)for(const y of [top+11,top+77]){
        const k=edge+13+j*18.6
        oval(k,y,3.55,3.55,paper,'#c6b393',.92);l(k-2.2,y+2.5,k+1,y+3,'#ffffff',.7)
      }
      for(let j=0;j<=N;j++){
        const a=x(j),r=equal?5:clamp((x(1)-left)*.31,1.45,5)
        if(j&&j<=3){box(x(j-1),top+20,a-x(j-1),48,(j%2?blue:amber)+'13',0)}
        o(a,top+44,r,ink);l(a,top+51,a,top+101,ash,1.1)
        if(j===0||j===N)txt(j===0?'0 s':num(j*dt)+' s',a,228,ink,18,76)
      }
      if(equal){
        for(let j=0;j<=30;j++){
          const a=left+scale*j;l(a,353,a,j%5?359:367,ash,1.25);if(j%5===0)txt(j+(j===30?' cm':''),a,386,ash,18)
        }
      }else{
        const lengths=[1,3,5].map((m,j)=>num((x(j+1)-x(j))/scale))
        for(let k=0;k<3;k++){
          const xx=167+k*278
          txt(`第 ${k+1} 段`,xx,376,ash,18);txt(lengths[k]+' cm',xx,410,k===1?amber:blue,23)
        }
      }
      return footer(equal?`${num(d)} cm ÷ 0.1 s　·　平均速率 ${num(d*.1)} m/s`:`相邻位移差 ${num(d*.04,3)} m　·　前三段位移比 1∶3∶5`)
    }
    function balanceColumn(x,base,h,width,share,k){
      const v=clamp(share),b=base-h*v,w=width/2
      halo(x,base+7,width,13);box(x-w,base-h,width,h,glint(x-w,width,'#f1fbff'),5)
      box(x-w+4,base-h+2,width-8,h-4,'#f2f7fc',4)
      if(v>0){
        box(x-w+4,b,width-8,h*v,grad(x-w,0,x+w,0,k+'e0',k,k+'b5',k+'fc',k),1)
        oval(x,b,w-4,5,k,k+'bb',1.1);l(x-w+11,b+2,x+w-11,b+2,'#ffffff66',1)
      }
      box(x-w+10,base-h+7,4,h-12,'#ffffff67',2)
      for(let j=1;j<10;j++)l(x+w-(j===5?17:11),base-h*j/10,x+w,base-h*j/10,'#667e9c',1.71)
      for(const y of [base-h,base])box(x-w-4,y-4,width+8,9,glint(x-w-4,width+8),3)
    }
    function fallBench(){
      const energy=i===77,top=75,base=389,x=234,r=energy?t:t*t,start=energy?10:20,dist=start*r,y=top+(base-top)*r
      halo(225,424,196,21);box(80,407,293,21,grad(0,407,0,430,'#5b7289','#fff','#a9bfd2','#334c63'),5)
      for(const q of [131,306]){
        box(q-8,47,16,360,glint(q-8,16),3)
        for(const yy of [32,387])box(q-16,yy,32,23,glint(q-16,32,'#91b8d1'),3)
      }
      box(106,40,228,18,grad(0,40,0,58,'#54687a','#ccd8e2','#203347'),6);box(206,30,56,28,glint(206,56),6);box(212,53,44,7,brass(212,44),2)
      box(199,403,68,5,ink,2);dash(x,60,x,403,'#99afc6',1.6)
      box(104,65,67,335,'#e7f1fa',5)
      for(let j=0;j<=100;j++){
        const a=top+j*3.14
        l(167-(j%10===0?19:j%5===0?12:5),a,167,a,ink,j%5?1:1.6)
        if(j%10===0)txt(num(start*j/100),126,a,ink,16,36)
      }
      if(!energy)for(let j=0;j<=10;j++){
        const q=top+3.14*j*j
        o(273,q,j<3?2.46:4.2,j<=10*t?blue:'#abc2d6');if(j%5===0)txt(`${j/5} s`,362,q,ash,19,62)
      }
      box(174,y-6,117,12,'#0a9be82b',6);arrow(x-17,y,170,y,coral,3);jewel(x,y,16.4,'#e3a22f')
      if(energy){
        txt('机械能总量 100 J',641,52,ink,24)
        for(let j=0;j<2;j++){
          const x=544+j*187,f=j?1-t:t,k=j?blue:amber
          balanceColumn(x,352,219,72,f,j?'#147bcf':'#e89222')
          txt(`${num(100*f)} J`,x,98,k,24);txt(j?'重力势能':'动能',x,390,k,21)
        }
      }else calibrated(484,99,321,241,0,2,0,20,v=>5*v*v,['时间 / s','下落距离 / m'],t,blue,4,4)
      return footer(energy?`下落 ${num(dist)} m · 动能 ${num(100*t)} J · 势能 ${num(100*(1-t))} J`:`时间 ${num(2*t)} s · 下落 ${num(20*r)} m · 速度 ${num(20*t)} m/s`)
    }
    function swingLab(){
      const timing=i===88,run=timing?trial(i,t).at(p):null,L=timing?run.length:1,a=timing?run.theta:(80*t-40)*D,arm=timing?252*L:287
      const cx=278,cy=75,z=timing?8:40,omega=z*D,xx=cx+arm*sin(a),yy=cy+arm*cos(a)
      for(const x of [69,487]){
        halo(x,417,54,9);box(x-38,400,76,18,grad(x,400,x,418,'#d9e5ef','#526679','#11253e'),4)
        box(x-6,cy-22,12,348,glint(x-6,12),2)
        for(const y of [59,367]){box(x-11,y,22,28,glint(x-11,22),4);bolt(x,y+10,4)}
      }
      box(49,cy-9,461,15,grad(0,cy-9,0,cy+6,'#536b7f','#e8f0f6','#2d4056'),3)
      for(const x of [69,487,cx]){box(x-14,cy-18,28,34,brass(x-14,28),4);bolt(x,cy,8)}
      if(timing){
        for(let j=0;j<=25;j++){
          const q=cy+12.6*j;l(130,q,j%5?139:149,q,ash,1.44)
          if(j%5===0&&j)txt(num(j/20),185,q,ash,17,61)
        }
        dash(141,cy+arm,cx,cy+arm,'#9cabb8',1.71);txt('摆长 / m',164,119,ash,17,95)
      }else{
        for(let j=-40;j<=40;j++){
          const u=j*D,r=181+(j%10===0?12:j%5===0?8:3)
          l(cx+180*sin(u),cy+180*cos(u),cx+r*sin(u),cy+r*cos(u),ash,j%10===0?1.6:.94)
          if(j%20===0)txt(`${num(j)}°`,cx+213*sin(u),cy+213*cos(u),ash,16,58)
        }
        ring(cx,cy,176,pi/2-omega,pi/2+omega,'#86a0b3',1.72)
      }
      dash(cx,cy+18,cx,399,'#adc1d5',1.45);ring(cx,cy,arm,pi/2-omega,pi/2+omega,'#007dd8a0',2.65)
      const arc=timing?.027:.013
      if(Math.abs(a)>arc)ring(cx,cy,63,pi/2-Math.max(0,a),pi/2-Math.min(0,a),amber,3.5)
      l(cx,cy+8,xx,yy,'#243a54',2.01);halo(xx,414,50,7)
      c.save();c.translate(xx,yy);c.rotate(-a);if(!stamp('bob',0,0,48,65.25))jewel(0,0,21,'#d59022');c.restore()
      if(timing){
        const x=691,y=203,r=113,w=r*2.189
        if(!stamp('timer',x,y,w,1.311*w)){o(x,y,r,glint(x-r,2*r));o(x,y,r-4,paper)}
        for(let j=0;j<12;j++){const q=j*pi/6;txt(5*j,x+r*.619*sin(q),y-r*.619*cos(q),ink,16,25)}
        const u=run.time*tau/60
        l(x-13*sin(u),y+13*cos(u),x+r*.761*sin(u),y-r*.761*cos(u),coral,2.7);bolt(x,y,5.5)
        txt(`已完成 ${run.completed} / 20 次`,x,352,ash,20);txt(run.time.toFixed(3)+' s',x,392,ink,31)
        footer(`摆长 ${num(L)} m · 周期 ${num(run.period,3)} s · 20 次用时 ${num(20*run.period)} s`);return run.reading
      }
      const ep=(1-cos(a))/(1-cos(omega)),pe=Number((ep*100).toFixed(1))
      txt(`摆角 ${num(a/D,1)}°`,686,66,ink,26)
      for(let j=0;j<2;j++){
        const x=612+j*143,f=j?ep:1-ep,k=j?blue:amber
        balanceColumn(x,348,191,59,f,j?'#147bcf':'#e89222')
        txt(num(j?pe:100-pe,1)+'%',x,116,k,23);txt(j?'势能':'动能',x,388,k,22)
      }
      return footer(`动能占 ${num(100-pe,1)}% · 势能占 ${num(pe,1)}% · 机械能守恒`)
    }
    function rotaryLab(){
      const electron=i===91,two=i===106,run=electron?null:trial(i,t).at(p),R=193,cx=256,cy=243
      const field=1+3*t,angle=electron?-.842+p*field:run.theta,r=electron?162/field:118*run.r
      if(electron){
        halo(cx,cy,235,224,'#7fc3f946')
        for(let j=-4;j<=4;j++)for(let n=-4;n<=4;n++){
          if(Math.hypot(j,n)>4.81)continue
          const x=cx+42*j,y=cy+42*n
          o(x,y,8.4,'#6ea0b9',1.1);o(x,y,1.65+1.85*t,'#267495')
        }
        o(cx,cy,r,'#1290791b');o(cx,cy,r,'#058a7e',2.59);o(cx,cy,4,ash)
      }else{
        halo(cx,cy+10,223,216)
        if(!stamp('dial',cx,cy,R*2.095,R*2.095)){
          o(cx,cy,R,glint(cx-R,R*2));o(cx,cy,R-16,ink)
          for(let j=1;j<=5;j++)o(cx,cy,30*j,'#6388af',1.4)
        }
        o(cx,cy,r,'#29adff',2.03);if(two)o(cx,cy,59,'#ffbe52a1',1.51)
      }
      const ux=cos(angle),uy=-sin(angle),tint=electron?amber:'#ffad33',vcol=electron?blue:'#28f4d0'
      function track(ra,force,speed,col,rad){
        const u=ra>0?1:-1,x=cx+ux*ra,y=cy+uy*ra
        l(cx+ux*u*19,cy+uy*u*19,x,y,electron?'#75a2b4':'#9db9d4',1.84)
        const k=electron?16.5:two?17:7.1,w=electron?62:two?28:24
        arrow(x,y,x+speed*w*uy*u,y-speed*w*ux*u,vcol,4.27)
        arrow(x,y,x-force*k*ux*u,y-force*k*uy*u,tint,4.27)
        jewel(x,y,rad,col)
        if(force*k<rad*2)arrow(x,y,x-force*k*ux*u,y-force*k*uy*u,tint,2.1)
      }
      if(two)track(-59,2,1,'#ff9d1d',10)
      if(electron)for(let j=1;j<12;j++){const a=angle-j*8/r;o(cx+r*cos(a),cy-r*sin(a),5-j*.36,'#00b1a6')}
      track(r,electron?field:run.force,electron?1:run.speed,electron?'#0da18f':'#1686ed',electron?7:10)
      const labels=electron?['磁感应强度',`${num(field)} mT`]:two?['蓝球离轴距离',`${num(run.r)} m`]:['转盘角速度',`${num(run.w)} rad/s`]
      txt(labels[0],649,79,ash,22);txt(labels[1],649,126,ink,32)
      rail(489,179,812,t,blue,two?4:3)
      for(const [k,col,message]of [[0,sea,electron?'速度大小不变':`切向速度 ${num(run?.speed)} m/s`],[1,amber,electron?'洛伦兹力指向圆心':`向心力 ${num(run?.force)} N`]]){
        const y=248+k*53
        arrow(472,y,521,y,col===sea&&electron?blue:col,3.48);txt(message,676,y,col===sea&&electron?blue:col,21,258)
      }
      txt(electron?'⊙  磁场垂直纸面向外':two?'金球为参照  ·  0.5 m，2 N':'质量 1 kg　·　半径 1 m',649,382,ash,20,376)
      return footer(electron?`慢放 · B = ${num(field)} mT · 轨道半径为初始的 ${num(1/field,3)} 倍`:run.reading)
    }
    function lostEnergy(){
      const loss=20*t,K=50-loss,w=194,top=143,H=loss*w/50
      function flow(x,y,h,dy,col){
        if(h<.001)return
        c.beginPath();c.moveTo(x,y);c.lineTo(x+57,y);c.bezierCurveTo(x+208,y,x+166,y+dy,x+328,y+dy);c.lineTo(x+341,y+dy);c.lineTo(x+341,y+dy+h);c.lineTo(x+328,y+dy+h);c.bezierCurveTo(x+166,y+dy+h,x+208,y+h,x+57,y+h);c.lineTo(x,y+h);c.closePath();c.fillStyle=grad(x,0,x+325,0,'#245b9f','#4997dd',col);c.fill()
      }
      txt('重力势能减少',173,179,ash,23);txt('50 J',173,234,ink,39)
      box(261,top,14,w,'#154a89',5);flow(279,top,w-H,-52,'#009d8f');flow(279,top+w-H,H,44,'#eb822c')
      box(624,top-52,13,w-H,'#037d72',4);if(H>0)box(624,top+w-H+44,13,H,'#b05919',4)
      txt('动能增加',738,120,sea,21);txt(num(K)+' J',738,164,ink,30)
      txt('阻力损耗',738,317,amber,21);txt(num(loss)+' J',738,361,ink,30)
      txt('损耗',129,410,amber,21);rail(204,410,587,t,amber,5)
      return footer(`势能减少 50 J · 动能增加 ${num(K)} J · 损耗 ${num(loss)} J`)
    }
    function deflection(){
      const run=trial(19,t),s=run.at(p),x=q=>97+702*q,y=q=>326-161*run.shift(q),M=450,N=92+49*t
      for(let j=0;j<=21;j++)l(82+j*35,163,82+j*35,358,'#e2eaf2',1)
      for(let j=0;j<=6;j++)l(82,163+j*32.5,817,163+j*32.5,'#e2eaf2',1)
      if(t)halo(M,N+64,111,17)
      if(t&&!stamp('magnet',M,N,155,155)){
        ring(M,N,55,pi,tau,ash,32);for(const v of [-1,1])box(M+v*55-16,N,32,66,v<0?coral:blue,3)
      }
      if(t)for(const v of [-1,1])txt(v<0?'N':'S',M+v*60,N+28,paper,20)
      txt(t?'靠近磁铁':'磁铁已移开',212,96,ink,23);txt('俯视 · 轨迹示意',716,98,ash,20)
      dash(x(0),326,x(1),326,ash,2.4);txt('原方向',762,348,ash,17)
      const pathAt=q=>[x(q),y(q)]
      c.setLineDash([7,5]);path(series(80,pathAt),blue+'ad',2.7);c.setLineDash([])
      if(s.f>0)path(series(81,q=>pathAt(q*s.f)),blue,3.5)
      for(let j=0;j<=12;j++)o(...pathAt(j/12),4.35,blue)
      const xx=x(s.f),yy=y(s.f),u=Math.atan2(-s.tangent*161,702)
      arrow(xx,yy,xx+67*cos(u),yy+67*sin(u),sea,4.6);halo(xx,yy+13,29,13);jewel(xx,yy,15,'#8d9db4')
      if(t&&s.f>.21&&s.f<.79){const u=Math.atan2(N+44-yy,M-xx);arrow(xx+16*cos(u),yy+16*sin(u),xx+58*cos(u),yy+58*sin(u),coral,3.5)}
      txt('移开',159,407,ash,19);rail(226,407,679,t,blue);txt('靠近',752,407,ash,19)
      return footer(s.reading)
    }
    function frictionTrial(){
      const critical=i===70,s=trial(i,t).at(p),x=132+s.x*(critical?86:78),floor=291
      halo(246,320,207,19);box(35,floor,398,23,grad(0,floor,0,floor+22,'#233d5b','#d2e2f1','#e8f2fd','#6a7f94','#1a3148'),5)
      for(let j=0;j<38;j++)l(47+j*10,floor+5,47+j*10,floor+(j%5?9:16),ash,1)
      const top=floor-66
      halo(x,floor,94,9);if(!stamp('timber',x+9,floor-34,147,70))box(x-63,top,126,66,'#bd8b55',5)
      const h=critical?69:36+43*t
      stamp('weight',x,top-h/2+7,h*.973,h)
      const offset=x+86,fx=x-25
      if(s.pull>0)arrow(offset,top+32,offset+8.14*s.pull,top+32,blue,4.1)
      if(s.friction>0)arrow(fx,floor-7,fx-8.14*s.friction,floor-7,coral,4.1)
      txt(`拉力 ${num(s.pull)} N`,247,60,blue,23)
      txt(s.state,247,103,ink,23)
      if(s.v>0)arrow(x-16,132,x+29+12*s.v,132,sea,3.8)
      txt(`摩擦力 ${num(s.friction)} N`,247,352,coral,23)
      rail(98,403,394,t,critical?blue:amber,critical?5:4)
      if(!critical)calibrated(525,108,291,221,5,25,0,8,k=>.3*k,['支持力 / N','滑动摩擦力 / N'],t,blue,4,4)
      else{
        const X=f=>525+28*f,Y=f=>334-f*37
        for(let j=0;j<=5;j++){
          l(X(j*2),83,X(j*2),334,'#ddeaf1',1.21);txt(2*j,X(2*j),361,ash,18)
        }
        for(let j=0;j<=6;j+=2){l(525,Y(j),805,Y(j),'#ddeaf1',1.21);txt(j,497,Y(j),ash,18)}
        arrow(525,334,525,71,ash,1.7);arrow(525,334,823,334,ash,1.7)
        txt('摩擦力 / N',578,45,ink,20);txt('水平拉力 / N',700,402,ash,20)
        l(525,334,X(6),Y(6),blue,4.2);l(X(6),Y(4),X(10),Y(4),sea,4.2)
        dash(X(6),Y(6),X(6),Y(4),ash,1.28);o(X(6),Y(6),5,blue);o(X(6),Y(4),6,paper);o(X(6),Y(4),6,sea,2.12)
        dash(X(s.pull),334,X(s.pull),Y(s.friction),amber,1.4);handle(X(s.pull),Y(s.friction),amber,8)
        txt('静止',567,182,blue,18);txt('滑动',769,155,sea,18)
      }
      return footer(s.reading)
    }
    function pressurePad(){
      const s=forceBench(i,t),x=236,r=1.51*s.area,base=274,depth=68*s.depth,y=base+depth
      txt('压力保持 20 N',x,55,ink,22)
      arrow(x,87,x,143,coral,5)
      const face=u=>base+depth*Math.exp(-(Math.max(0,Math.abs(u-x)-r)**2)/526)
      const outline=[...series(192,f=>{const q=36+399*f;return [q,face(q)]}),[435,410],[36,410]]
      halo(235,408,239,21);path(outline,'#c48835',1,grad(0,base,0,408,'#ffe6b2','#f2c981','#db9943'))
      for(let k=1;k<=371;k++){
        const X=42+389*frac(.351263*k),Y=face(X)+5+(400-face(X))*frac(.732193*k),r=.71+1.64*frac(.1541*k)
        oval(X,Y,r*1.24,r*.71,'#aa6a2364','#ffe4a7ab',.7)
      }
      box(x-r,y-27,r*2,27,grad(0,y-27,0,y,'#cddfec','#4b709b','#1f406b','#b7cbd9'),5)
      for(const k of [-1,1]){const X=x+k*(r-7);box(X-8,y-42,16,42,blue,4);bolt(X,y-23,5)}
      stamp('weight',x,y-72,92,102)
      handle(x+r-7,y-23,blue,7)
      calibrated(530,105,285,225,20,100,0,10,q=>200/q,['受力面积 / cm²','压强 / kPa'],t,blue,4,5)
      return footer(s.reading)
    }
    function ropeForce(){
      const s=forceBench(i,t),tug=i===23,y=223,x=450
      const label=k=>Math.abs(k)<1e-6?'0 N':`${k<0?'向左':'向右'} ${num(Math.abs(k))} N`
      function rope(x,y,face){
        c.save();c.translate(x,y);c.scale(face,1)
        if(!stamp('grip',0,0,328,65)){box(-163,-19,116,38,ink,5);l(-69,0,164,0,amber,11)}
        c.restore()
      }
      if(tug){
        halo(x,y+29,389,19);rope(276,y,1);rope(624,y,-1)
        o(x,y,24,brass(x-24,48));bolt(x,y,14)
        txt('固定左拉力 5 N',234,57,amber,22);txt(`右拉力 ${num(s.b)} N`,657,57,blue,22)
        dash(450,94,450,348,ash,1.5)
        arrow(x,136,x-5*32,136,amber,5.5);if(s.b>0)arrow(x,136,x+s.b*32,136,blue,5.5)
        o(x,136,6,ink);o(x,136,2,paper)
      }else{
        const origin=358,scale=33
        txt('第一个力  +4 N',221,57,amber,22);txt(`第二个力  ${num(s.b)} N`,646,57,blue,22)
        for(let j=-8;j<=12;j++){
          const x=origin+scale*j
          l(x,97,x,302,j===0?'#678399':'#dce7f1',j===0?1.86:1.04)
          if(j%4===0)txt(num(j),x,322,ash,18)
        }
        l(76,284,803,284,ash,2);arrow(origin,140,origin+4*scale,140,amber,5)
        dash(origin+scale*4,140,origin+scale*4,203,amber,1.6)
        if(s.b)arrow(origin+scale*4,203,origin+scale*(4+s.b),203,blue,5.1)
        handle(origin+(4+s.b)*scale,203,blue,7)
        dash(origin+s.net*scale,218,origin+s.net*scale,278,sea,1.71)
        if(s.net)arrow(origin,269,origin+s.net*scale,269,sea,6);else o(origin,269,9,sea)
        txt('N',829,283,ash,19);txt(s.direction,450,362,sea,22)
      }
      if(tug){if(s.net)arrow(450,302,450+s.net*32,302,sea,5.75);else o(450,302,8,sea);txt(s.direction,450,353,sea,21)}
      txt(tug?'右拉力':'第二个力',139,409,ink,21);rail(244,409,646,t,blue,tug?5:8);txt(tug?num(s.b)+' N':label(s.b),765,409,blue,21,162)
      return footer(s.reading)
    }

    function linkedGauges(){
      const {pull,reading}=forceBench(66,t),y=200
      for(const side of [-1,1]){
        const left=side<0,col=left?blue:amber,x=450+side*(177+111*t),hook=450+5*side
        txt(`${left?'甲':'乙'}表  ${num(pull)} N`,450+side*252,57,col,26)
        halo(x,y+67,176,15)
        const coil=series(240,v=>[450+side*(28+(29+111*t)*v),y+10*sin(tau*11*v)])
        l(hook,y,450+side*184,y,'#5b758d',6);l(hook,y-1.5,450+side*184,y-1.5,'#c8d5de',2)
        path(coil,'#704023',3.55);path(coil,'#ffc884',1.56)
        ring(hook,y,15,left?0:pi,left?pi*1.86:pi*2.87,'#324a61',7)
        ring(hook,y-1,15,left?0:pi,left?pi*1.86:pi*2.87,'#cddce8',3.5)
        const end=x+side*139
        l(x+116*side,y,x+128*side,y,ash,9);o(end,y,13,ash,6);o(end,y-1,13,'#ccdde6',2.7)
        box(x-119,y-54,238,108,grad(0,y-54,0,y+54,'#173656',left?'#3899e7':'#fba653',col,left?'#06487c':'#803c15'),14)
        box(x-109,y-45,218,86,grad(0,y-44,0,y+41,'#97b5cb','#f8fbff','#dbe6ee','#667f9a'),9)
        box(x-101,y-37,202,65,'#fffdf3',6);box(x-91,y+11,182,10,ink,4)
        for(let j=0;j<=40;j++){
          const X=x+side*(83-j*4.15),major=j%5===0
          l(X,y+7,X,y-(major?10:1),ink,major?1.9:1.1)
          if(!(j%10))txt(j/5,X,y-23,ink,18)
        }
        const a=x+side*(83-t*166)
        path([[a,y-9],[a+6,y+19],[a-6,y+19]],'#a42b27',1,coral);txt('N',x,y+34,ink,15)
        for(const k of [-1,1])bolt(x+k*107,y+37,4)
        const b=450+side*238
        if(pull>0)arrow(b+side*t*82,312,b-side*t*82,312,col,5)
        else o(b,312,5,col)
        txt(left?'乙拉甲':'甲拉乙',b,351,col,20)
      }
      txt('0 N',178,405,ash,19);rail(254,405,646,t,blue,8);txt('8 N',722,405,ash,19)
      return footer(reading)
    }
    function parallelogram(){
      const {half,net,reading}=forceBench(71,t),x=115,y=229,r=156,a=r*cos(half),b=r*sin(half)
      for(let j=0;j<=12;j++){
        l(37+j*34,33,37+j*34,425,'#dfeaf3',1.1)
        l(37,33+j*32.65,445,33+j*32.65,'#dfeaf3',1.1)
      }
      ring(x,y,r,-pi/2,pi/2,'#819bb6',1.8)
      for(let j=-18;j<=18;j++){
        const u=j*pi/36,d=r+(j%3?5:11)
        l(x+r*cos(u),y+r*sin(u),x+d*cos(u),y+d*sin(u),j%3?ash:ink,j%3?1.36:2)
      }
      if(t>0&&t<1){
        path([[x,y],[x+a,y-b],[x+2*a,y],[x+a,y+b]],null,0,'#2c89c815')
        dash(x+a,y-b,x+2*a,y,sea,2.8);dash(x+a,y+b,x+2*a,y,blue,2.8)
      }
      if(t>0)ring(x,y,51,-half,half,amber,2.8)
      if(net>.001)arrow(x,y,x+2*a,y,amber,5.4)
      for(const side of [-1,1]){
        const k=side<0?blue:sea,Y=y+b*side
        if(t===0&&side>0)continue
        arrow(x,y,x+a,Y,k,4.75);handle(x+a,Y,k,8)
        txt(t===0?'两股各 5 N':'5 N',x+a+50,Y+side*Math.max(0,33-b),k,19)
      }
      bolt(x,y,9);txt(num(t*180,0)+'°',67,196,amber,20)
      txt(`合力 ${num(net,3)} N`,362,401,amber,21)
      calibrated(516,104,295,220,0,180,0,10,v=>10*cos(v*D/2),['夹角 / °','合力 / N'],t,amber,6,5)
      return footer(reading)
    }
    function brakes(){
      const run=trial(107,t),s=run.at(p),w=116
      txt('定性示意',450,39,ash,18)
      for(const side of [-1,1]){
        const left=side<0,x=450+side*212,y=82,angle=left?s.solid:s.angle,n=left?0:s.cuts,col=left?blue:amber
        txt(left?'完整铜板':n?`铜板 · ${n} 条缝`:'对照板 · 无缝',x,39,col,23)
        halo(x,316,147,15);box(x-119,299,238,18,grad(0,299,0,317,'#839db6','#dee9f5','#597288','#243b54'),5)
        box(x-9,y-3,18,220,glint(x-9,18),6)
        box(x-34,233,68,68,grad(x-34,0,x+34,0,'#872823','#ea665d','#ce3746'),6)
        dash(x-96,269,x+96,269,ash,1.5)
        c.setLineDash([5,6]);ring(x,y,201,pi/2-26*D,pi/2+26*D,col,1.8);c.setLineDash([])
        c.save();c.translate(x,y);c.rotate(-angle)
        box(-6,0,12,132,glint(-6,12),3)
        const copper=grad(-58,0,58,0,'#a65730','#fbb78d','#d97b43','#bc552a','#df8950')
        box(-w/2,122,w,20,copper,3)
        const unit=(w-5*n)/(n+1)
        for(let k=0;k<=n;k++){
          const u=-w/2+k*(unit+5)
          box(u,139,unit,69,copper,1.3);l(u+1,141,u+1,206,'#ffcc947d',1.6)
        }
        for(const k of [-1,0,1])bolt(40*k,132,k?3:6)
        c.restore();jewel(x,y,14,ink);bolt(x,y,7)
        box(x-35,244,70,53,grad(x-35,0,x+35,0,'#174287','#117adb','#0e539b'),4)
        box(x-36,236,72,10,grad(0,235,0,247,'#4a637e','#e1edf9','#60778f'),3);txt('S',x,270,paper,22)
        const X=z=>x-154+z*308,Y=z=>351-21*z/(26*D)
        l(X(0),351,X(1),351,'#bfd0df',1.2)
        path(series(193,z=>[X(z),Y(run.swing(6*z,n))]),col,2.3)
        l(X(s.f),326,X(s.f),378,ink,1.7);o(X(s.f),Y(angle),5,col)
      }
      txt('无缝',161,408,ash,19);rail(239,408,661,t,amber,6);txt('6 条缝',746,408,ash,19)
      return footer(s.reading)
    }
    function steelRule(){
      const coil=i===83,blind=art?.exam,offset=90,spacing=coil?45:7.2,left=coil?offset:234
      const total=coil?(40+Math.round(t*120))/10:(300+Math.round(t*600))/100,end=offset+total*(coil?45:72)
      const read=coil?`${total.toFixed(1)} mm ÷ 20 = ${num(total/20,3)} mm`:`${total.toFixed(2)} − 2.00 = ${(total-2).toFixed(2)} cm`
      halo(451,366,424,21)
      box(54,239,792,119,grad(0,239,0,358,'#526578','#a9baca','#f2fafc','#c2cfd8','#e4f0f9','#8596ae','#374a62'),8)
      for(let j=0;j<156;j++)l(64+189*frac(j*.39),243+110*frac(.618*j),572+265*frac(.933*j),243+110*frac(.618*j),j%3?'#fcffff4f':'#4957642b',.7)
      const max=coil?16:100
      for(let j=0;j<=max;j++){
        const x=offset+j*spacing,major=coil||!(j%10),h=major?43:j%5?23:34
        l(x,242,x,242+h,ink,major?2.17:1.18)
        if(major)txt(coil?j:j/10,x,309,ink,21)
      }
      for(const x of [78,822])bolt(x,333,9)
      txt(coil?'mm':'cm',450,337,blue,19)
      if(coil){
        box(61,173,786,39,grad(0,173,0,212,'#343e54','#b7c6d9','#f2f4f9','#67819b','#1a2e45'),6)
        for(const x of [58,812]){box(x,164,30,57,grad(0,164,0,221,'#224b7c','#2481c8','#0d3b71'),5);bolt(x+15,192,7)}
        const step=(end-left)/20
        for(let j=0;j<20;j++){
          const x=left+j*step,g=grad(0,147,0,238,'#9f4419','#ffe1ae','#d88e4b','#e69a5d','#ffbc79','#783414')
          box(x,148,step,89,g,step*.343)
          box(x,148,step,89,grad(x,0,x+step,0,'#62321a91','#e8884312','#fff4c450','#de61221c','#381508ae'),step*.343)
          l(x+step*.4,156,x+step*.4,178,'#fff9e588',Math.max(1,step*.069))
        }
        txt('20 匝紧密排列',450,55,ink,22)
      }else{
        box(left,165,end-left,72,grad(0,165,0,237,'#602f13','#ffedba','#efb269','#dc8c38','#c47830','#7b3f0d','#ffc079'),4)
        for(let n=0;n<85;n++){const h=170+62*frac(.443*n);l(left+1,h,end-1,h,n%2?'#ffeaad4a':'#7e32241c',.91)}
        txt('毫米刻度尺',450,55,ink,22)
      }
      for(const [x,k] of [[left,ink],[end,coral]]){
        const dir=x===left?-1:1
        box(x+dir*10-10,145,20,95,grad(0,145,0,240,k,x===left?ash:'#f3764b',k),3)
        bolt(x+dir*10,169,6);l(x,133,x,275,k,1.91)
      }
      l(left,117,end,117,ash,1.76);for(const x of [left,end])l(x,108,x,129,ash,2)
      if(!blind){
        handle(end,117,coral);txt(coil?'0':'2.00',left,84,ink,19);txt(total.toFixed(coil?1:2),end,84,coral,19)
        txt(coil?'由总宽求直径':'两端位置相减',450,403,ash,21)
      }
      return scaleAnswer(read)
    }
    function scaleAnswer(value){
      // Practice mode never prints the numerical result into the canvas.
      if(!art?.exam)return footer(value)
      return value
    }
    function massStation(){
      const v=20*t,m=2.7*v,k=Math.cbrt(t),x=232,y=285,w=119*k
      txt(`铝块体积 ${num(v,1)} cm³`,x,54,ink,22)
      halo(x,368,208,14)
      if(!stamp('scale',x,y,354,172)){box(x-177,244,354,107,glint(x-177,354),14);box(x-128,298,184,46,ink,5)}
      if(v>0){
        const a=x-w*.642,b=222-w*.96
        path([[a,b],[a+w,b],[a+w,b+w*.96],[a,b+w*.96]],'#617681',1,grad(a,0,a+w,0,'#b8c7ce','#939fac','#adbcc3'))
        path([[a+w,b],[a+w*1.291,b-w*.25],[a+w*1.291,b+w*.71],[a+w,b+w*.96]],'#687789',1,grad(0,b,0,b+w,'#516475','#788897'))
        path([[a,b],[a+w*.291,b-w*.25],[a+w*1.291,b-w*.25],[a+w,b]],'#7c939e',1,grad(a,b,a+w,b-w*.2,'#e9f7ff','#b2c3cd'))
        for(let n=0;n<178;n++)l(a,b+n*w*.00534,a+w,b+n*w*.00534,n%3?'#ffffff13':'#26476015',.71)
        halo(x,226,w*.86,9,'#25395555')
      }
      const X=x-34,Y=y+44
      box(X-78,Y-14,156,29,'#053348',5);txt(m.toFixed(2)+' g',X,Y,'#93ffe2',21)
      rail(85,402,376,t,blue)
      calibrated(522,101,299,226,0,20,0,54,v=>v*2.7,['体积 / cm³','质量 / g'],t,blue,4,3)
      return footer(`体积 ${num(v,1)} cm³ · 质量 ${m.toFixed(2)} g · ${v?'密度 2.7 g/cm³':'空盘调零'}`)
    }
    function displacedWater(){
      const v=5+Math.round(30*t),total=40+v,Y=n=>389-3.85*n,blind=art?.exam
      for(const [x,level] of [[229,40],[641,total]]){
        const changed=x>450,y=Y(level),r=75,L=x-r,R=x+r
        halo(x,408,127,17);box(x-99,385,198,19,glint(x-99,198),9);box(x-95,397,190,7,ink,3)
        vessel(x,64,389,r,level*3.85/320,'#299fed',()=>{
          if(changed){
            const k=Math.cbrt(v/35);if(!stamp('basalt',x-10,388-47*k,128*k,117*k))jewel(x-10,383-43*k,43*k,ash)
          }
        },false)
        // Read the lowest point of the meniscus, not the edges against the glass.
        const profile=series(61,f=>[L+3+144*f,y-7*(2*f-1)**8])
        path([...profile,[R-3,y+10],[L+3,y+10]],null,0,'#54bbe82e');path(profile,'#0877ac',2.09)
        for(let n=0;n<=80;n++){
          const major=n%10===0,b=Y(n)
          l(R-(major?33:n%5?12:21),b,R-2,b,ink,major?1.79:1)
          if(major)txt(n,R+29,b,ink,17)
        }
        txt('mL',R+29,45,ash,17)
        txt(changed?blind?'浸没后':`${level} mL`:'原有 40 mL',x,33,changed?blue:ink,21)
        if(!blind&&changed){dash(x,y,R+5,y,blue,1.9);handle(x,y,blue)}
      }
      if(!blind){
        dash(362,Y(40),639,Y(40),ash,1.4);const h=Y(total)
        dash(490,h,624,h,blue,1.4);l(490,h,490,Y(40),amber,2.6)
        for(const b of [h,Y(40)])l(482,b,498,b,amber,2.67)
        txt(`+${v} mL`,433,(Y(40)+h)*.5,amber,20)
      }
      return scaleAnswer(`${total} mL − 40 mL = ${v} cm³`)
    }
    function wireSection(){
      const d=.2+.8*t,x=231,y=230,r=126*d
      txt('截面放大',x,50,ink,21);halo(x,366,168,19)
      o(x,y,127.5,'#a5b6c7',1.5)
      const body=grad(x-r,y-r,x+r,y+r,'#824123','#ffce9d','#9c4d2b','#dd9054','#f5be86')
      o(x,y,r,body);o(x,y,r,'#814124',1.25)
      for(let j=0;j<173;j++){
        const a=tau*frac(.618034*j),q=r*sqrt(frac(.631211*j))*.924
        oval(x+q*cos(a),y+q*sin(a),.92,.73,j%2?'#593018a4':'#fff5d35c')
      }
      for(const q of [x-r,x+r])l(q,y-11,q,y+11,ink,2.4)
      l(x-r,y,x+r,y,paper,4.8);l(x-r,y,x+r,y,ink,1.99);handle(x+r,y,blue);o(x,y,3.6,ink)
      txt(`d = ${d.toFixed(2)} mm`,x,400,blue,22)
      stamp('reel',397,319,112,123)
      calibrated(525,109,289,220,.2,1,0,1.6,D=>pi*D*D/2,['直径读数 / mm','电阻率 / (μΩ·m)'],t,blue,4,4)
      return footer(`R = 2 Ω · L = 1 m · 电阻率 ${num(pi*d*d/2,3)} μΩ·m`)
    }
    function fineScale(){
      const blind=art?.exam
      if(i===80){
        const j=Math.round(t*9),zero=204+j*6,match=zero+j*54
        const alloy=(y,h)=>grad(0,y,0,y+h,'#5a728a','#edf4f9','#ccd8df','#f7faff','#c2d0d9','#4f6278')
        txt('主尺 / mm',157,61,ink,21);txt('10 格游标',740,61,ink,21)
        halo(445,334,388,19);box(52,109,793,119,alloy(109,119),8)
        for(let n=0;n<13;n++){
          const x=84+60*n,major=n%5===0
          txt(n+10,x,144,ink,20);l(x,major?165:178,x,226,ink,major?2.6:2.11)
        }
        box(zero-40,225,620,117,grad(0,225,0,342,'#07345c','#0057b1','#187ae0','#074684'),9)
        box(zero-27,226,594,87,alloy(226,87),4)
        for(let n=0;n<=10;n++){
          const x=zero+54*n
          l(x,228,x,n%5===0?271:261,ink,n%5?2:2.62);txt(n,x,290,ink,19)
        }
        for(const x of [zero-19,zero+559])bolt(x,326,6)
        if(!blind){
          l(match,167,match,264,coral,3.88);o(match,226,4.5,coral)
          path([[zero-8,324],[zero,312],[zero+8,324]],null,0,paper)
          txt('第 '+j+' 格对齐',454,56,coral,23)
          txt('0',210,393,ash,18);rail(249,393,651,t,blue,9);txt('9',693,393,ash,18)
        }
        return scaleAnswer(`12 mm + ${j} × 0.1 mm = ${(12+j/10).toFixed(1)} mm`)
      }
      if(i===81){
        const j=Math.round(49*t),y=225,edge=390.68+j*.916,X=k=>68+k*46
        txt('固定刻度 / mm',224,67,ink,21);txt('微分筒',723,60,ink,21)
        halo(412,377,417,24);box(38,132,529,186,grad(0,132,0,318,'#2d4459','#8da8bc','#e1ecf3','#f8fdff','#b3c4d7','#6d8196','#172e42'),11)
        for(let h=0;h<137;h++){const Y=141+166*frac(.34357*h);l(54,Y,461,Y,'#fcffff21',.66)}
        l(50,y,edge+1,y,ink,2.31)
        for(let k=0;k<=8;k++){
          if(X(k)>=edge)break
          l(X(k),y,X(k),y+(k%2?45:-41),ink,2.31)
          if(k%2===0)txt(k/2,X(k),161,ink,21)
        }
        const top=61,end=389
        path([[edge,105],[edge+126,top],[edge+245,top],[edge+245,end],[edge+126,end],[edge,345]],ink,1,grad(0,75,0,384,'#485969','#a4b3bf','#e1eef6','#f5fcff','#dae6eb','#8ca4b4','#485870'))
        for(let n=-6;n<=6;n++){
          const N=(j+n+50)%50,Y=y+144*sin(n*.175),major=N%5===0
          l(edge+2,Y,edge+(major?65:40),Y,n===0&&!blind?coral:ink,major?2.52:1.88)
          if(major)txt(N,edge+94,Y,ink,19)
        }
        const rim=edge+127
        box(rim,top,18,328,grad(0,top,0,end,ink,'#1473db','#68acf1','#175899',ink),3)
        for(let k=0;k<85;k++){
          const Y=top+(k+.5)*328/85
          l(rim+27,Y,rim+111,Y,'#354c5ba8',1.24)
        }
        for(const dir of [-1,1])arrow(761,y+dir*26,761,y+dir*98,blue,3)
        if(!blind){
          handle(761,y,blue);l(edge-26,y,edge+43,y,coral,3.6);txt(`第 ${j} 格`,758,360,blue,22)
          txt('整毫米',151,367,ink,18);txt('半毫米',317,367,blue,18)
          dash(X(7),y+48,338,345,blue,1.52);l(338,345,319,345,blue,2)
        }
        return scaleAnswer(`3.5 mm + ${j} × 0.01 mm = ${(3.5+j/100).toFixed(3)} mm`)
      }
      const full=art?.voltRange||10,n=Math.round(t*100),X=450,Y=404,a=z=>pi*(1.2+.6*z/100),point=(z,r)=>[X+r*cos(a(z)),Y+r*sin(a(z))]
      halo(450,409,396,26);box(79,27,742,390,grad(0,27,0,417,'#4e687f','#b8cbdc','#e1ecf2','#53657c'),23)
      box(86,34,728,376,grad(0,34,0,410,'#f8f8ee','#fffef6','#f2eee3'),18)
      for(const x of [112,788])for(const y of [61,387])bolt(x,y,8)
      ring(X,Y,295,a(0),a(100),ink,1.88);ring(X,Y,233,a(0),a(100),blue,1.7)
      for(let k=0;k<=100;k++){
        const big=k%10===0
        l(...point(k,295),...point(k,big?250:k%5?281:267),ink,big?2.36:1.61)
        if(big){txt(k,...point(k,323),ink,21);txt(num(k*full/100,3),...point(k,209),blue,17,38)}
      }
      txt('格',152,201,ink,19);txt('V',244,318,blue,21)
      txt('直流电压',207,362,ink,19);txt(`量程 ${full} V`,681,362,blue,20)
      const center=point(n,295);l(X+3,Y,...point(n,293),'#6335281d',7);l(X,Y,...center,coral,3.7)
      if(!blind)o(...center,4.6,coral)
      ring(X,Y,32,pi,tau,ink,25);bolt(X,Y,15)
      return scaleAnswer(`${full} V × ${n} / 100 = ${(n*full/100).toFixed(full===2.5?3:1)} V`)
    }
    function equalArms(){
      const m=20+80*t,a=(t-.5)*.48,origin=450,center=165,X=k=>origin+cos(a)*k,Y=k=>center+sin(a)*k
      halo(450,374,390,23);box(103,355,694,25,grad(0,355,0,380,'#536c84','#dbeafb','#8ea4bb','#18334c'),7)
      for(const side of [-1,1]){
        const x=origin+side*78
        l(origin,center,x,356,ink,13);l(origin,center,x,356,'#d2deeb',8);l(origin,center,x,356,'#8697ab',3)
        box(x-26,343,52,15,glint(x-26,52),4)
      }
      l(396,304,504,304,ash,6);l(396,302,504,302,'#dfe9f0',3)
      ring(origin,center,114,-pi/2-.454,-pi/2+.454,'#aec5dd',21)
      for(let j=-6;j<=6;j++){
        const angle=.065*j
        l(origin+103*sin(angle),center-103*cos(angle),origin+121*sin(angle),center-121*cos(angle),j?ash:sea,j?1.66:4.3)
      }
      arrow(origin,center,origin+119*sin(a),center-119*cos(a),amber,4.1)
      c.save();c.translate(origin,center);c.rotate(a);box(-311,-10,622,20,grad(0,-10,0,10,ink,'#b2bdc9','#44627c',ink),4)
      for(let j=-20;j<=20;j++)l(13*j,-7,13*j,j%5?0:6,ink,j%5?1:2)
      c.restore();o(origin,center,19,ink);o(origin,center,12,brass(origin-13,26));bolt(origin,center,6)
      for(const side of [-1,1]){
        const x=X(side*252),y=Y(side*252),base=y+103,left=side<0
        box(x-9,y-14,18,27,left?blue:amber,4);bolt(x,y,7)
        for(let k of [-1,1])l(x,y+6,x+k*61,base,ash,2.26)
        oval(x,base,71,8,'#dde7f0',ash,1.8)
        if(left)box(x-31,base-56,62,56,grad(x-31,0,x+31,0,ink,'#2e8eed','#0450b4'),4)
        else{const h=71*Math.cbrt(m/60);stamp('weight',x,base-h*.453,h,h)}
        box(x-72,base,144,10,grad(0,base,0,base+10,'#e8f6ff','#41617e',ink),4)
        txt(left?'60 g':num(m,1)+' g',x,71,left?blue:amber,24)
      }
      txt('20 g',174,410,ash,18);rail(244,410,656,t,blue,8);txt('100 g',721,410,ash,18)
      return footer(`右盘 ${num(m,1)} g · ${t===.5?'天平平衡':t>.5?'右盘下沉':'左盘下沉'}`)
    }
    function springScale(){
      const hard=i===68,mass=i===21,amount=10*t,F=t*(hard?20:5),k=hard?200:50,x=220,y=184+15.8*amount
      halo(231,408,195,19);box(48,389,143,25,grad(0,389,0,414,'#8797ae','#dce6f0',ink),7)
      box(97,47,17,342,glint(97,17),6);box(82,49,185,15,grad(0,49,0,64,'#65798f','#fafbff','#445f79'),4)
      for(const X of [105,x]){box(X-13,42,26,32,blue,6);bolt(X,56,7)}
      l(x,70,x,84,ink,3.4)
      const points=series(396,f=>[x+27*sin(22*pi*f),84+(y-84)*f+5*cos(22*pi*f)])
      path(points,'#174767',6.3);path(points,grad(x-27,0,x+27,0,'#486179','#ffffff','#aedcff','#7394b5'),3.7)
      l(x,y,x,y+23,ink,3);ring(x,y+23,9,-1.4,pi*1.36,ash,3.4)
      if(mass){
        if(t){
          const count=Math.ceil(t*10);l(x,y+19,x,y+26+count*6.32,ink,3.9)
          for(let j=0;j<count;j++){
            const w=31*sqrt(clamp(t*10-j));box(x-w,y+24+j*6.32,2*w,5.63,brass(x-w,2*w),2)
          }
        }
        txt(`${num(500*t)} g`,346,104,ink,18,79)
      }else if(t){const h=37+31*Math.cbrt(t);stamp('weight',x,y+22+.46*h,h,h)}
      if(hard){
        l(156,84,156,184,ash,1.85);for(const yy of [84,184])l(148,yy,164,yy,ash,1.86)
        dash(156,184,x,184,ash,1.5);txt('原长',150,33,ash,17)
        if(t>0){l(156,184,156,y,amber,3.1);l(149,y,163,y,amber,2.1)}
      }
      const left=310
      box(left-4,162,88,202,grad(left,0,left+78,0,'#537189','#f4fcfe','#dae7ee','#97afc4','#e0eaf6'),7)
      for(let j=0;j<=50;j++){
        const Y=184+j*3.16,large=j%5===0
        l(left,Y,left+(large?28:13),Y,ink,large?1.7:.91)
        if(j%10===0)txt(j/(hard?5:10),left+51,Y,ink,17)
      }
      txt(hard?'cm':'N',350,139,ash,19);arrow(x+1,y,left-6,y,coral,4.2);handle(left-25,y,blue,6)
      txt(mass?'g = 10 N/kg':`k = ${k} N/m`,349,56,ink,18)
      const cap=mass?500:hard?10:5,max=hard?20:10
      calibrated(519,103,296,225,0,cap,0,max,q=>q*max/cap,[mass?'钩码质量 / g':hard?'伸长量 / cm':'拉力 / N',hard?'弹力 / N':'伸长量 / cm'],t,blue,5,5)
      return footer(`${mass?'质量 '+num(t*500)+' g  ·  ':''}拉力 ${num(F)} N  ·  伸长 ${num(amount)} cm`)
    }
    function bath(x,top,w,bottom,y,contents,col='#26a3d9'){
      const R=x+w
      halo(x+w/2,bottom+11,w*.612,17);box(x-14,bottom-1,w+28,17,grad(0,bottom,0,bottom+16,ink,'#bcd6e6','#809db4','#1b314a'),6)
      box(x,top,w,bottom-top,grad(0,top,0,bottom,'#eef9ff','#fcfdff','#d7edff'),3)
      box(x+3,y,w-6,bottom-y,grad(0,y,0,bottom,col+'54',col+'82','#0879ab9d'),0)
      c.save();c.beginPath();c.rect(x+3,y,w-6,bottom-y);c.clip()
      for(let j=0;j<35;j++){
        const a=x+w*frac(j*.6817),b=bottom-74*frac(j*.343119)
        path(series(16,f=>[a-42+83*f,b+3*sin(tau*f+j)+5*cos(pi*f+j*3)]),'#d9faff2e',1.7)
      }
      c.restore();contents()
      box(x+3,y,w-6,bottom-y,grad(0,y,0,bottom,'#389bcd15','#2ab2ee32'),0)
      for(const X of [x,R]){box(X-3,top,7,bottom-top,glint(X-3,7),2);box(X-5,bottom-13,12,15,ink,2);box(X-5,top-4,11,10,ink,2)}
      l(x,top,R,top,'#7b919f',1.46);l(x+3,y,R-3,y,'#087c9c',1.8);l(x+4,y+2,R-4,y+2,'#efffffaa',1.31)
    }
    function depthBench(){
      const x=181,y=137+t*231
      bath(57,100,387,393,137,()=>{
        const points=series(61,f=>[x+141*f,y+(100-y)*f-48*sin(pi*f)])
        path(points,ink,4);path(points,'#5b7a96',1.52)
        for(let j=0;j<=50;j++){
          const Y=137+231*j/50
          l(99,Y,j%10?105:117,Y,ink,j%10?1:1.97);if(!(j%10))txt(num(j/50),78,Y,ink,16,31)
        }
        dash(108,y,x,y,amber,2.3);o(x,y,26,glint(x-26,52));o(x,y,21,blue);o(x,y,18,'#054568');handle(x,y,sea,8)
      })
      txt('水深 / m',108,56,ink,20);dial(331,130,96,10*t,0,10,5,'kPa')
      calibrated(535,106,277,218,0,1,0,10,h=>10*h,['深度 / m','水产生的压强 / kPa'],t,blue,5,5)
      return footer(`水深 ${num(t)} m · 水产生的压强 ${num(10*t)} kPa`)
    }
    function fluidLoad(){
      const compare=i===30,rho=800+400*t,F=compare?rho/100:10*t,x=compare?243:245,w=125,y=compare?194:200-w*(1-t)
      const tone=compare?ink:amber
      bath(52,compare?129:168,381,compare?350:387,compare?161:200,()=>{
        const metal=glint(x-w*.5,w,'#e2a970')
        box(x-5,51,10,y-51,glint(x-5,10),3);box(x-12,y-12,24,18,ink,3)
        box(x-33,42,66,19,grad(0,42,0,61,ink,blue,ink),5);bolt(x,52,6)
        box(x-w*.5,y,w,w,compare?metal:grad(0,y,0,y+w,'#99522e','#e2a059','#f9bc80','#d58b4c','#ffd399'),5)
        if(!compare)for(let j=0;j<107;j++){
          const Y=y+3+118*frac(.37812*j);path(series(27,f=>[x-62+124*f,Y+1.21*sin(7*f+j)+.92*cos(j-f*2)]),'#74371b26',.8)
        }
        for(let j=1;j<10;j++){l(x-54,y+w*j/10,x+54,y+w*j/10,'#1f343dc4',1.42)}
        for(const a of [-1,1])for(const b of [8,w-8])bolt(x+a*54,y+b,3.57)
      })
      const root=compare?y+82:y+w-.5*w*t,scale=compare?8.35:12.1
      if(F>0)arrow(x,root,x,root-F*scale,sea,5.5)
      if(compare){
        txt('浸没物块',128,111,ink,20);txt('排出的液体',671,55,ink,22)
        txt(`浮力 ${num(F)} N`,360,107,sea,21)
        const X=663,base=343,surface=174
        halo(X,351,146,15);box(X-104,339,208,15,glint(X-104,208),5)
        vessel(X,105,base,88,(base-surface)/233,'#279acb',null,false)
        for(let j=0;j<=12;j++){
          const Y=base-(base-surface)*j/10
          l(X+66,Y,X+(j%5?76:85),Y,ink,j%5?1.5:2.14)
        }
        txt('1 L',790,surface,blue,19)
        arrow(X,212,X,212+scale*F,amber,5.5);txt(`重力 ${num(F)} N`,508,271,amber,20,112)
        txt('800',177,402,ash,18);rail(235,402,661,t,blue);txt('1200 kg/m³',759,402,ash,18)
        return footer(`密度 ${num(rho,0)} kg/m³ · 浮力和排液重力均为 ${num(F)} N`)
      }
      handle(x,y+8,blue,6);txt('排水量 / L',117,133,tone,18)
      for(let j=0;j<=10;j++){
        const Y=200+w*j/10;l(110,Y,132-(j%5?11:0),Y,ink,j%5?1.2:1.9)
        if(j%5===0)txt(num(j/10),89,Y,ink,17)
      }
      dash(121,200+t*w,x-w/2,200+t*w,amber,1.53)
      calibrated(524,111,289,216,0,100,0,10,v=>v/10,['浸入比例 / %','浮力 / N'],t,blue,4,5)
      return footer(`排开 ${num(t)} L 水 · 浮力 ${num(F)} N`)
    }
    function ballastStation(){
      const s=trial(31,t).at(p),x=277,y=239-22*s.dy
      bath(42,64,499,356,94,()=>{
        dash(54,239,523,239,'#225d84ab',1.52)
        if(!stamp('sub',x,y-22,260,166))oval(x,y,130,51,amber)
        const top=y+25
        box(x-80,top,160,22,ink,4);box(x-74,top+4,148,14,paper,2)
        if(t)box(x-74,top+4,t*148,14,'#0794db',2)
        for(let j=1;j<8;j++)l(x-74+18.5*j,top+16,x-74+18.5*j,top+(j%2?12:8),ink,1.24)
        handle(x-74+148*t,top+11,blue,5)
      })
      txt('排水质量 100 t',141,34,ink,19)
      if(s.net)arrow(467,y,467,y-s.net*.451,sea,5.43);else o(467,y,6,sea)
      const base=234,F=10*s.mass
      txt('浮力',653,50,sea,20);txt('重力',786,50,amber,20)
      arrow(653,base,653,base-121,sea,6);arrow(786,base,786,base+.121*F,amber,6)
      dash(599,base,837,base,ash,1.3);txt('1000 kN',653,86,sea,19);txt(num(F)+' kN',786,base+.121*F+29,amber,19)
      txt(`压载水 ${num(s.mass-80)} t`,292,391,ink,20)
      txt('0',74,416,ash,16);rail(106,416,478,t,blue,8);txt('40 t',517,416,ash,16)
      return footer(s.reading)
    }
    function floatingScale(){
      const rho=800+400*t,v=80000/rho,x=228,line=198,f=q=>2.83*(80000/q-200/3),z=line+f(rho),top=z-113
      bath(62,166,345,407,line,()=>{
        const k=grad(x-46,0,x+46,0,'#316588','#b6def0','#fff','#e2eef9','#7ea6c5','#164467')
        oval(x,z+61,45,54,'#aae2ed99',ash,2.5)
        oval(x,z+79,35,32,glint(x-35,70,'#435c6f'),ash,1.3)
        for(let j=0;j<99;j++){
          const a=tau*.618*j,r=29*sqrt(frac(j*.7134));jewel(x+r*cos(a),z+80+r*sin(a)*.87,3.17,'#687a86')
        }
        box(x-18,top,36,151,grad(x-18,0,x+18,0,'#447086','#eeffff','#fff','#97b3c1','#547693'),7)
        box(x-31,z+25,62,7,k,3);oval(x,top,18,4,'#dce9f7',ink,1.32)
        for(let n=0;n<=40;n++){
          const Y=z-f(800+10*n)
          l(x-14,Y,x+(n%10?n%5?-4:3:12),Y,ink,n%10?.84:1.62)
          if(!(n%10)){l(x-67,Y,x-22,Y,ash,1.21);txt(800+n*10,x-98,Y,ink,15)}
        }
      })
      txt('kg/m³',128,66,ink,19);dash(184,line,342,line,coral,2);handle(259,line,blue,7)
      calibrated(512,106,302,218,800,1200,60,100,q=>80000/q,['液体密度 / (kg/m³)','排液体积 / cm³'],t,blue,4,4)
      return footer(`密度 ${num(rho,0)} kg/m³ · 排液 ${num(v)} cm³ · 浮力 0.8 N`)
    }
    switch (i) {
      case 0: {
        const x=249,pr=100-40*t,boil=pr<=70
        halo(x,403,227,27);box(69,367,360,40,glint(69,360),8);box(72,374,354,26,ink,5)
        for(let j=0;j<4;j++)o(98+12*j,386,3,j<2?'#ff9f56':'#bed6df')
        l(150,373,347,373,'#fa6842',4);l(365,386,402,386,'#58bfff',3)
        vessel(x,159,353,94,.691,'#169bd1',(s)=>{if(boil)stream(x,s,94,342,.56+.44*clamp(4*t-3))})
        bellJar(x,83,152,370);box(x-22,66,44,29,brass(x-22,44),5)
        for(const [k,width] of [[ink,12],['#476586',4]]){
          c.beginPath();c.moveTo(x,68);c.lineTo(x,61);c.quadraticCurveTo(x,41,x+20,41);c.lineTo(593,41);c.quadraticCurveTo(617,41,617,65);c.lineTo(617,108);c.strokeStyle=k;c.lineWidth=width;c.stroke()
        }
        txt('90 ℃',x,124,coral,25);dial(617,182,113,pr,60,100,4,'kPa');txt(`${num(pr,1)} kPa`,617,317,ink,24)
        rail(475,368,799,t,blue);for(let j=0;j<=4;j++)txt(100-10*j,475+81*j,402,j===3?coral:ash,19)
        return footer(`${num(pr,1)} kPa   ·   90 ℃ 恒温   ·   ${boil?'持续沸腾':'尚未沸腾'}`)
      }
      case 6: case 7: return heatTrace(i===6)
      case 5: {
        const value=Math.round(40*t)-10,y0=311-7.5*value
        halo(390,423,149,17,'#37577346');box(320,34,167,398,glint(320,167),24);box(324,38,159,390,'#f4f8fb',22)
        gauge(372,86,386,-10,30,value)
        dash(110,y0,319,y0,coral,1.56);txt('视线与液面齐平',196,y0-22,coral,18)
        const a=672,b=228,Y=j=>b-36*(j-value)
        halo(a+9,b+15,159,163);o(a,b,140,glint(a-140,280));o(a,b,134,paper)
        c.save();c.beginPath();c.arc(a,b,131,0,tau);c.clip()
        box(a-82,b-142,45,284,glint(a-82,45));box(a-71,b-143,23,285,'#ffede7');box(a-71,b,23,142,grad(a-71,0,a-48,0,'#8d162b','#ff5c56','#b6162a'),0)
        for(let j=Math.max(-10,value-3);j<=Math.min(30,value+3);j++){
          l(a-26,Y(j),a+(j%5?7:38),Y(j),j===0?blue:ink,j%5?1.9:3.1)
          if(j%5===0)txt(num(j),a+72,Y(j),j===0?blue:ink,23)
        }
        dash(a-129,b,a+127,b,coral,1.85);c.restore();txt('每小格 1 ℃',a,399,ash,21)
        return footer(`${num(value)} ℃   ·   ${value===0?'与零刻线齐平':`零刻线${value<0?'下方':'上方'} ${Math.abs(value)} 格`}`)
      }
      case 39: {
        for (let j=0;j<2;j++){
          const x=167+j*420,oil=!!j,temp=t*(oil?40:20),col=oil?'#ed9014':'#149dda'
          plate(x,358,95);vessel(x,141,345,95,oil?.734:.66,col)
          txt(`${oil?'油':'水'}   1 kg`,x,95,oil?amber:blue,25)
          gauge(x+158,94,352,0,40,temp,'升温 / ℃',10,2)
          txt(`+${num(temp,1)} ℃`,x,254,ink,24,138)
        }
        return footer(`各吸热 ${num(84*t,1)} kJ   ·   水升温 ${num(20*t,1)} ℃   ·   油升温 ${num(40*t,1)} ℃`)
      }
      case 1: case 83: return steelRule()
      case 2: case 22: case 72: case 73: case 86: case 103: return carts()
      case 3:{
        const x=242,y=235,base=369,osc=cos(17*p)
        halo(x,408,226,24,'#183a5c63');box(x-184,base,368,40,glint(x-184,368),8);box(x-182,base+10,364,21,ink,5)
        for(const s of [-1,1])bolt(x+s*158,base+21,6)
        box(x-54,base+19,108,3,t===0?'#f6b959':'#4ddedd',2)
        if(!stamp('clock',x,y,225,265)){
          dial(x,y+14,96,68,0,120,6,'');for(const s of [-1,1])oval(x+s*65,y-79,41,33,'#f69431')
        }
        box(x-6,y-104,19,39,'#fafcfc',3)
        c.save();c.translate(x+3,y-61);c.rotate(osc*.36);l(0,-3,0,-36,ink,4);box(-12,-39,24,11,glint(-12,24),3);c.restore()
        for(let j=0;j<Math.round(t*47);j++){
          const a=x-122+244*frac(j*.718+.33),b=119+224*frac(j*.2316+.502)
          if(Math.abs(a-x)>85||b<y-78)o(a+8*cos(j+3*p),b+6*sin(j+3*p),2.6,'#1681c58c')
        }
        bellJar(x,77,154,base+1);box(x-22,61,44,24,brass(x-22,44),4)
        for(const [color,w] of [[ink,12],['#476888',4]]){
          c.beginPath();c.moveTo(x,62);c.bezierCurveTo(x,9,449,20,500,137);c.quadraticCurveTo(512,165,544,165);c.strokeStyle=color;c.lineWidth=w;c.stroke()
        }
        halo(661,365,181,18)
        if(!stamp('pump',662,260,274,224)){box(535,212,235,132,glint(535,235),16);dial(652,260,54,t,0,1,2,'')}
        const label=t===0?'理想真空':t===1?'正常空气':`空气 ${num(100*t,0)}%`
        for(let j=0;j<4;j++){
          const z=frac(j/4+.765*p);c.save();c.globalAlpha=t*(1-z)*.77;ring(350,266,64+z*117,-.52,.52,blue,4);c.restore()
        }
        txt(label,676,78,ink,25);rail(520,395,804,t,blue);txt('抽气',471,396,sea,19)
        return footer(`${label}   ·   铃锤仍振动   ·   ${t===0?'无空气传声':t===1?'正常传声':'传声减弱'}`)
      }
      case 4:{
        const len=mix(10,25),freq=(10/len)**2,end=280+len*20,phi=15*freq*p,amp=75*cos(phi),y=185
        halo(161,402,146,24);box(70,y,190,215,grad(71,0,260,0,'#154f7e','#337aa9','#14528b'),10)
        box(79,245,170,128,grad(83,0,246,0,'#083668','#195792'),12)
        for(let q=0;q<9;q++)box(103+14.7*q,279,6.6,66,'#102b48',3)
        for(const X of [93,236])for(const Y of [257,359])bolt(X,Y)
        box(59,y,221,36,grad(0,y,0,y+36,'#9aaebf','#edf7ff','#6f849c'),5)
        bolt(239,y+18);bolt(89,y+18)
        box(182,65,24,113,glint(182,24),4);for(let j=0;j<9;j++)l(183,92+j*6,204,90+j*6,ink,1.47)
        box(87,54,214,9,glint(87,214),4);for(let q of [86,302])jewel(q,58,11,ink)
        box(171,40,46,39,glint(171,46),7);box(113,129,35,47,ink,2);box(90,92,166,35,glint(90,166),6)
        box(63,146,217,26,grad(0,146,0,173,'#879fb4','#fff','#91a2b7'),4)
        box(93,172,187,13,'#9badbc',1)
        const f=q=>1.5*q*q-.5*q**3,at=(q,h)=>[280+(end-280)*q,y-7-f(q)*h]
        for(const h of [-75,0,75]){c.setLineDash([6,6]);path(series(43,z=>at(z,h)),'#c6d3e1',1.68);c.setLineDash([])}
        const pts=series(105,z=>at(z,amp))
        path(pts,ink,14);path(pts,grad(280,0,end,0,'#859eb4','#dbe9f0','#a6bbcb','#d6e3ec'),11)
        for(let j=0;j<=len;j++){const [a,b]=at(1-j/len,amp);l(a,b-4,a,b+(j%5?0:4),ink,1.3)}
        handle(...at(1,amp),amber,9);dash(280,75,280,123,ash,1.5);l(280,78,end,78,ash,1.6);l(end,69,end,87,ash,1.6)
        txt(`${num(len,1)} cm`,(280+end)/2,48,ink,25)
        const X=344,Y=352
        for(let j=0;j<=8;j++)l(X+58*j,Y-43,X+58*j,Y+43,'#e1ecf2',1)
        l(X,Y,808,Y,'#a9c2d7',1.5);path(series(287,z=>[X+464*z,Y-34*cos(phi+24*freq*z)]),blue,3)
        handle(X,Y-34*cos(phi),blue,6);txt('相同时间内的振动',576,290,ash,19)
        return footer(`伸出 ${num(len,1)} cm   ·   相对频率 ${num(freq,3)} 倍   ·   慢动作`)
      }
      case 8:{
        const x=318,y=216,u=146,ratio=1+2*t,v=u*ratio,X=x+v,h=47
        opticalRail(390,[[x-u,y+h],[x,355],[X,365]],90,824)
        halo(X,y,62,175,'#4eb7d02b');screenAt(X,56,376)
        for(const s of [-1,1])box(x-8,y+(s<0?-153:5),16,148,glint(x-8,16),1)
        box(x-18,y-5.8,36,11.6,ink,3);o(x,y,4,paper)
        dash(103,y,821,y,'#56718893',1.36)
        pointer(x-u,y+h,y-h,'#e17623',11);pointer(X,y-h*ratio,y+h*ratio,sea,11)
        for(const s of [-1,1])ray(x-u,y+h*s,X,y-h*ratio*s,s<0?'#d05818':sea,.61,2.2)
        handle(X,376,blue,8)
        txt('物体',x-u,105,amber,23);txt('光屏',X,31,blue,21);txt('小孔',x-57,134,ash,19);l(x-54,151,x-9,206,ash,1.12)
        txt(`屏距 ${num(10+20*t,1)} cm`,(x+X)/2,95,ink,19,136)
        return footer(`屏距 ${num(ratio*10,1)} cm   ·   像倒立   ·   像高为物高的 ${num(ratio)} 倍`)
      }
      case 9: case 11: case 89:return refraction()
      case 10:{
        const d=.5+2.5*t,x=450,y=312,h=154,a=x-d*103,b=x+d*103
        opticalRail(384,[[x,326],[a,y]],72,828)
        box(x-9,83,18,250,glint(x-9,18),3);box(x-11,82,7,249,'#83d5e9aa',2)
        for(let j=0;j<12;j++)l(x+2,92+20*j,x+11,86+20*j,'#edeffb',1.42)
        dash(89,y,807,y,'#8ba3b8',1.3);pointer(a,y,y-h,amber,11)
        c.save();c.globalAlpha=.57;pointer(b,y,y-h,blue,11);c.restore()
        for(let k of [0,1]){
          const touch=y-h+(k?1:-1)*.173*(x-a)
          ray(a,y-h,x,touch,'#de8528',.77,2.15);ray(x,touch,a-58,touch+(touch-y+h)/Math.max(1,x-a)*(x-a+58),sea,.35,2.15)
          dash(x,touch,b,y-h,'#708faa',1.85)
        }
        handle(a,y,amber);txt('物体',a,108,amber,22);txt('虚像',b,108,blue,22)
        txt('镜面',x,56,ash,19)
        for(let s of [-1,1]){const v=x+s*d*103;arrow(x,341,v,341,s<0?amber:blue,2.1);l(v,333,v,349,ash,2)}
        return footer(`物距 ${num(d)} m   ·   像距 ${num(d)} m   ·   物像相距 ${num(2*d)} m`)
      }
      case 12:{
        const x=348,y=172,half=90,h=half*sqrt(3)/2,incident=17*D,entry=x-half/2,X=508+184*t
        const glass=[[x-half,y+h],[x,y-h],[x+half,y+h]]
        opticalRail(392,[[116,222],[x,y+h],[X,374]])
        box(x-half-19,y+h,2*half+38,11,glint(x-half-19,2*half+38),3)
        path(glass.map(([u,v])=>[u+15,v-9]),'#cbdfe9',1.2,'#c0dbe721')
        path([glass[1],[x+15,y-h-9],[x+half+15,y+h-9],glass[2]],'#5893bc',1.5,'#acd9ed95')
        path(glass,'#4a92b2',2.52,grad(x-half,y-h,x+half,y+h,'#eaf7ff9f','#a4e2f279','#a0c5e5cc'))
        const source=156,YY=y+(entry-source)*Math.tan(incident)
        lightSource(source,YY,-incident,103);ray(source,YY,entry,y,'#5c778e',0,8.26);l(source,YY,entry,y,paper,4.6)
        screenAt(X,122,371)
        const colors=['#f34135','#ff8d16','#ffca16','#52cb38','#15b6d6','#2967e8','#8134c3']
        colors.forEach((color,j)=>{
          const n=1.47+j*.023,inside=Math.asin(sin(incident+30*D)/n)-30*D,m=Math.tan(inside)
          const dx=(h-half/2*m)/(sqrt(3)+m),exit=x+dx,Y=y-h+dx*sqrt(3),out=30*D-Math.asin(n*sin(30*D-inside)),end=Y-(X-exit)*Math.tan(out)
          l(entry,y,exit,Y,color,1.77);ray(exit,Y,X,end,color,0,3.32);box(X-11,end-2.72,22,5.43,color,1.3)
        })
        handle(X,362,blue,7);txt('入射白光',172,147,ink,21);txt('接收屏',X,84,blue,21)
        return footer(`屏距${t<.35?'较近':t>.75?'较远':'居中'}   ·   紫光偏折更多   ·   色散已放大`)
      }
      case 13:case 14:{
        const simple=i===13,x=simple?367:450,y=214,f=simple?(6+12*t)*17:116,u=(15+15*t)*11.6,v=f*u/(u-f),end=x+v
        opticalRail(386,simple?[[x,347],[109,333]]:[[x-u,y],[x,348],[end,366]],54,845)
        dash(89,y,826,y,'#7f95a7',1.53)
        if(simple){
          box(105,101,8,246,glint(105,8),3)
          for(let s of [-1,0,1]){
            const h=s*88,k=['#df6d1e','#137e96','#1268d1'][s+1]
            lightSource(153,y+h,0,91);ray(153,y+h,x,y+h,k,.479,2.38);ray(x,y+h,x+f+84,y-h*84/f,k,.54,2.38)
          }
        }else{
          const h=68,H=h*v/u
          screenAt(end,74,363);pointer(x-u,y,y-h,amber,11);pointer(end,y,y+H,sea,11)
          // The first ray passes through F, the second goes through the optical
          // centre, the third is parallel to the axis behind the lens.
          for(const [r,col]of [[-h,'#e76d1c'],[0,blue],[H,sea]]){
            ray(x-u,y-h,x,y+r,col,.459,2.02);ray(x,y+r,end,y+H,col,.62,2.02)
          }
          txt('物',x-u,93,amber,24);txt('像屏',end,48,blue,20);handle(x-u,y,amber);handle(end,362,blue,7)
        }
        glassLens(x,y,24,144)
        for(let s of simple?[1]:[-1,1]){const X=x+s*f;o(X,y,4,ink);txt('F',X,y+25,ink,19)}
        if(simple){handle(x+f,y,blue,7);txt('平行光',173,65,ash,20);txt('焦距 '+num(f/17,1)+' cm',x+f,69,blue,21)}
        return footer(simple?`焦距 ${num(f/17,1)} cm   ·   平行光在主轴上相交`:`物距 ${num(u/11.6)} cm   ·   像距 ${num(v/11.6)} cm   ·   倒立${Math.abs(v/u-1)<.003?'等大':v>u?'放大':'缩小'}   ·   ${num(v/u)} 倍`)
      }
      case 15:return optometry()
      case 16: return equalArms()
      case 35:
      case 36: {
        let s = i === 16 ? mix(20, 100) : mix(1, 5),
          a = i === 16 ? 246 : i === 35 ? 188 : 85,
          b = i === 16 ? 246 : 67 * s,
          origin = i === 16 ? 450 : 339,
          angle = i === 16 ? (s - 60) / 200 : i === 35 ? (s - 3) * 0.08 : 0
        path(
          [
            [origin - 61, 364],
            [origin, 202],
            [origin + 61, 364],
          ],
          V,
          4,
          '#62649a80',
        )
        let x = origin - a * cos(angle),
          y = 202 - a * sin(angle),
          x2 = origin + b * cos(angle),
          y2 = 202 + b * sin(angle)
        l(x, y, x2, y2, W, 9)
        pearl(origin, 202, 10, B)
        for (let [q, r, k, v] of [
          [x, y, B, i === 16 ? '60 g' : i === 35 ? '6 N' : n(s) + ' kg'],
          [x2, y2, A, i === 16 ? n(s) + ' g' : i === 35 ? '4 N' : '1 kg'],
        ]) {
          l(q, r, q, r + 65, k)
          box(q - 47, r + 65, 94, 47, k)
          txt(v, q, r + 88, dark, 22)
          o(q, r, 6, k)
        }
        return footer(
          i === 16
            ? s === 60
              ? '平衡'
              : s < 60
                ? '左端下沉'
                : '右端下沉'
            : i === 35
              ? `左侧 12 N·m   ·   右侧 ${n(4 * s)} N·m`
              : `秤砣距支点 ${n(10 * s)} cm   ·   被测质量 ${n(s)} kg`,
        )
      }
      case 17: return massStation()
      case 18: return displacedWater()
      case 19: return deflection()
      case 20: case 21: case 68: return springScale()
      case 23: case 25: return ropeForce()
      case 24: case 70: return frictionTrial()
      case 66: return linkedGauges()
      case 26: return pressurePad()
      case 27: return depthBench()
      case 29: case 30: return fluidLoad()
      case 31: return ballastStation()
      case 32: return floatingScale()
      case 28:{
        const h=380+380*t,X=262,y=358,H=.3763*h,Y=y-H
        halo(X,423,226,21,'#16304d59');box(76,412,372,15,glint(76,372),4)
        const mercury=grad(210,0,311,0,'#233645','#677885','#cddfe4','#7895a2','#485f70','#bdd0dc','#283843')
        box(X-46,37,92,349,grad(215,0,309,0,'#a3c1d3','#faffff','#deecf5','#fff','#7492a3'),[26,26,0,0]);box(X-39,Y,78,h*.3763+28,mercury,[7,7,0,0])
        oval(X,Y,39,5,'#becdd6','#678096',1);l(X-27,53,X-27,390,'#ffffff83',5.7)
        box(125,342,277,67,'#c3dce778',8);box(132,358,263,47,glint(133,263,'#53697d'),5)
        oval(X,358,131,4,'#a6b2bc','#364658');l(125,342,125,410,ash,2);l(402,342,402,410,ash,2)
        for(const x of [153,184])arrow(x,327-(31+71*t),x,339,amber,3)
        badge('近似真空',113,58,ash,135);l(175,58,249,58,ash,1.3)
        for(let j=0;j<=38;j++){
          const u=y-20*j*.3763,a=j===19||j%5===0||j===38
          l(311,u,311+(a?30:14),u,j===19||j===38?coral:ash,a?2:1)
          if(j===19||j===38||j===0||j===10||j===30)txt(j*20,368,u,j===19||j===38?coral:ink,18)
        }
        dash(262,Y,433,Y,blue,1.36);dash(406,358,494,358,blue,1.36)
        arrow(432,Y,432,y,blue,2.74);arrow(432,y,432,Y,blue,2.74);handle(X,Y,blue)
        txt(`${num(h,1)} mm`,502,(Y+y)/2,blue,21,116)
        dial(687,182,111,.5+t*.5,.5,1,5,'atm');txt(`${num(.5+t*.5)} atm`,687,319,ink,24)
        rail(532,368,818,t);txt('0.50',532,402,ash,18);txt('1.00',818,402,ash,18);badge('外界气压',677,402,ash)
        return footer(`外压 ${num(.5+t*.5)} atm   ·   汞柱高度差 ${num(h,1)} mm`)
      }
      case 33: return kineticCart()
      case 34: case 88: return swingLab()
      case 37: {
        let y = 315 - 61 * t
        box(94, 56, 712, 11, W)
        l(216, 66, 216, 140, W, 6)
        l(173, 144, 173, y, B, 4)
        l(259, 144, 259, 181 + 61 * t, B, 4)
        l(514, 66, 514, y - 46, B, 4)
        l(600, y - 46, 600, y - 101 - 61 * t, B, 4)
        for (let [x, r] of [
          [216, 144],
          [557, y - 46],
        ]) {
          o(x, r, 43, '#d2e3f9')
          o(x, r, 43, B, 4)
          o(x, r, 10, W)
          box(x === 557 ? x - 42 : x - 85, y, 84, 47, V)
          txt('40 N', x === 557 ? x : x - 43, y + 23, dark)
        }
        l(557, y - 46, 557, y, W, 4)
        arrow(259, 181 + 61 * t, 259, 242 + 61 * t, G)
        arrow(600, y - 101 - 61 * t, 600, y - 141 - 61 * t, G)
        txt('40 N', 317, 217 + 61 * t, G)
        txt('20 N', 680, y - 121 - 61 * t, G)
        txt('定滑轮', 221, 397)
        txt('动滑轮', 559, 397)
        return footer(`绳端移动   ·   左 ${n(t)} m    右 ${n(t * 2)} m`)
      }
      case 38:
        bars(60, 60 * t, 60, ['有用功', '额外功'], 'J')
        return footer(`总功 ${n(60 + 60 * t)} J  ·  机械效率 ${n(100 / (1 + t))}%`)
      case 40:{
        const reflect=u=>1-Math.abs(((u%2)+2)%2-1),gas=[]
        let count=0
        for(let j=0;j<80;j++){
          const u=frac(j*.618034+.117),h=frac(j*.27639+.17),z=frac(j*.38128+.31)
          const tx=reflect(.02+.47*u+t*(2*frac(j*.754877666+.172)-1)+.01*sin(p+j))
          if(tx>.5)count++
          for(let k=0;k<2;k++){
            const y=reflect(h+t*(1.2+.027*j)+k*.37+.021*sin(p*1.61+j)),depth=reflect(z+t*(1.9-.031*j)+k*.21+.03*cos(p+j))
            gas.push([450+(k?-1:1)*(tx-.5)*652,344-214*y,depth,k])
          }
        }
        halo(450,386,403,36,'#395c8951');box(78,352,744,53,grad(0,352,0,410,'#6891af','#b5cada','#16334f','#59718b'),11)
        box(98,95,704,265,grad(0,94,0,361,'#a7cada64','#edfafb3f','#6fafd53c'),3)
        for(let j=0;j<2;j++){
          const x=94+j*689;box(x,94,19,269,glint(x,19),5);box(x-4,85,27,23,brass(x-4,27),4)
          box(84,97+j*248,732,14,grad(0,97+j*248,0,111+j*248,'#6e94a8','#eaf6fd','#677989'),4)
          for(const a of [100,799])bolt(a,104+248*j,6)
        }
        dash(450,110,450,347,ash,1.9)
        gas.sort((a,b)=>a[2]-b[2]);for(const [x,y,d,k] of gas){
          c.globalAlpha=.48+.52*d;jewel(x,y,4.45+4.7*d,k?'#f79e21':'#0878cd')
        }c.globalAlpha=1
        box(106,110,688,236,grad(106,0,794,0,'#28466121','#fff0',[.32,'#ffffff24'],[.46,'#fff0'],[.77,'#fff1'],'#28466123'),0)
        txt(`左侧蓝球 ${80-count} 颗`,274,53,blue,24);txt(`右侧蓝球 ${count} 颗`,626,53,blue,24)
        rail(131,384,769,t,blue);return footer(`蓝色粒子在右侧的比例 ${num(count*1.25,1)}%   ·   ${t<.02?'刚撤去隔板':t<.61?'两种粒子相互扩散':'局部数量仍有起伏'}`)
      }
      case 41: case 99:{
        const iso=i===99,f=iso?(1+4*t)/5:1-t*155/297,V=5*f,T=iso?300:300*f**(-.4),P=40*T/300/f
        const x=220,y=388,w=223,H=249*f,top=y-H,k=iso?blue:coral,reflect=u=>1-Math.abs(((u%2)+2)%2-1)
        halo(x,414,184,21,'#294e7373');box(81,91,278,308,grad(82,0,359,0,'#bad6e9','#f5fdff','#bbcad931','#addafc69','#628193'),6)
        box(x-w/2,top,w,H,iso?'#66c8e750':grad(0,y,0,top,'#f9b27214',`rgba(249,126,61,${.567*t})`),0)
        const speed=sqrt(T/300)
        for(let j=0;j<85;j++){
          const a=j*2.39996+p*speed*(j%2?1:-1)*(.68+(j%19)*.09),r=95*sqrt(reflect(j*.89723+p*.78*speed)),u=reflect(j*.21283+p*speed*(1+j%4*.21)/(f*3.38))
          const b=x+r*cos(a),d=y-9-(H-18)*u
          c.globalAlpha=.43+.53*(.5+.5*sin(a));o(b,d,3.52+.91*sin(a),iso?'#108ac7':`rgb(${Math.round(22+211*t)},${Math.round(152-47*t)},${Math.round(245-199*t)})`)
        }c.globalAlpha=1
        box(x-14,top-94,28,89,glint(x-14,28),2);box(x-63,top-98,126,23,glint(x-63,126),8);box(x-63,top-101,126,16,blue,6)
        for(let j=-6;j<=6;j++)l(x+8.4*j,top-97,x+8.4*j,top-90,'#91c4e0',1)
        box(x-114,top-25,228,25,glint(x-114,228),5);for(const a of [-21,-7])l(x-112,top+a,x+112,top+a,ink,3)
        for(const X of [87,336]){
          box(X,87,17,307,glint(X,17),2);box(X-5,86,27,11,brass(X-5,27),3)
        }
        for(let j=0;j<=25;j++)l(333,y-j*249/25,j%5===0?304:321,y-j*249/25,ash,j%5===0?2.1:1)
        box(62,y,316,25,grad(0,y,0,y+25,'#859aa9','#f9fafb','#2b3a5a'),5)
        box(x-w/2,112,w,y-112,grad(x-w/2,0,x+w/2,0,'#0f4c740a',[.14,'#fcffff58'],[.21,'#ffffff0f'],[.93,'#ffffff31'],'#1543621f'),0)
        handle(x,top-12,blue,7)
        const Y=q=>iso?200/(1+4*q):300*(1-155*q/297)**(-.4)
        txt(iso?'恒温   300 K':'理想绝热压缩',515,57,ink,24);txt(iso?`${num(P,1)} kPa`:`${num(T,1)} K`,744,57,k,25)
        plot(464,115,348,239,iso?0:300,iso?200:420,Y,series(125,z=>z),iso?'体积':'压缩进度',t,k)
        return footer(iso?`V = ${num(V)} L   ·   p = ${num(P,1)} kPa   ·   pV = 200 kPa·L`:`体积为初态的 ${num(f*100,1)}%   ·   温度约 ${num(T,1)} K   ·   理想绝热模型`)
      }
      case 42:{
        const x=238,axis=330,r=46,rod=r*2.23/.67,a=4*pi*t,j=Math.min(3,Math.floor(4*t)),z=4*t-j
        const piston=angle=>axis-r*cos(angle)-sqrt(rod*rod-(r*sin(angle))**2)
        const head=78,pin=piston(a),y=pin-19,s=x+r*sin(a),v=axis-r*cos(a),lift=12*sin(pi*z)
        const stages=['吸气','压缩','做功','排气'],colors=['#0c76bf','#6b52cc','#d96014','#496878'],shade=colors[j]
        halo(x,422,208,17);box(x-142,402,284,16,glint(x-142,284),5)
        for(const side of [-1,1]){
          const X=x+side*88
          box(X-14,65,28,327,glint(X-14,28),3)
          for(let k=0;k<12;k++)box(X+(side<0?-32:-5),96+12*k,37,6,grad(0,96+12*k,0,102+12*k,'#98adba','#354e65'),2)
          box(X-17,223,34,17,glint(X-17,34),3)
          bolt(X,231,6)
        }
        box(x-74,head,148,y-head,grad(0,head,0,y,shade+'87',shade+'22'),0)
        for(let k=0;k<37;k++){
          const u=frac(.753*k+.259),h=frac(.321*k+.15*sin(3*k+7*p))
          o(x-61+122*u,head+6+(y-head-12)*h,1.36+1.56*frac(.313*k),shade+'b2')
        }
        box(x-104,60,208,18,grad(0,60,0,78,'#5c7589','#bbcfdf','#2a425a'),3)
        for(const side of [-1,1]){
          const u=x+side*43,Y=77+((j===0&&side<0||j===3&&side>0)?lift:0)
          path([[x+side*155,35],[u+side*14,35],[u,49],[u,68]],'#4a6277',23)
          path([[x+side*155,35],[u+side*14,35],[u,49],[u,68]],Y>77.02?shade:'#b4c8d7',13)
          box(u-4,Y-51,8,50,glint(u-4,8),1);box(u-18,Y-3,36,7,glint(u-18,36),2)
          if(Y>77.02)arrow(side<0?x-151:x+91,35,side<0?x-91:x+151,35,paper,2.2)
        }
        box(x-9,27,18,47,glint(x-9,18),3);for(let k=0;k<5;k++)l(x-11,33+5*k,x+11,33+5*k,ink,2)
        if(t>.489&&t<.539){halo(x,88,68,53,'#ffb200e3');path([[x,74],[x-4,89],[x+6,84],[x+2,101]],'#ff7026',4)}
        oval(x,axis,83,83,glint(x-83,166));o(x,axis,72,'#122a44');o(x,axis,58,'#eaf3fb',4)
        l(x,axis,s,v,ink,23);l(x,axis,s,v,brass(x-54,108),17);bolt(x,axis,12,a)
        l(x,pin,s,v,ink,22);l(x,pin,s,v,glint(Math.min(x,s)-7,Math.abs(x-s)+14),17);bolt(s,v,12,a)
        box(x-73,y,146,43,glint(x-73,146),5);for(const h of [6,12])l(x-72,y+h,x+72,y+h,ink,2.8);bolt(x,pin+4,9)
        const atTop=pin<164,bound=z<.001||z>.999,state=bound?(atTop?'上止点':'下止点'):j%2?'活塞上行':'活塞下行'
        if(!bound){const dir=j%2?-1:1;arrow(388,pin-22*dir,388,pin+22*dir,shade,4)}
        txt(`第 ${j+1} 冲程   ${stages[j]}`,643,79,shade,31)
        txt(bound?'活塞换向，处在冲程交界处':j===0?'进气门打开，混合气进入':j===3?'排气门打开，废气排出':j===1?'两阀关闭，气体被压缩':'高温气体膨胀，推动活塞',643,138,ink,22)
        const X=u=>453+386*u,Y=u=>243+1.05*(piston(4*pi*u)-177)
        box(X(j/4),185,96.5,123,shade+'14',5)
        for(let h=0;h<=4;h++)l(X(h/4),183,X(h/4),308,'#bfcede',1)
        path(series(177,u=>[X(u),Y(u)]),'#a7bccc',2);path(series(167,u=>[X(u*t),Y(u*t)]),shade,3.3)
        handle(X(t),Y(t),shade);for(let h=0;h<4;h++)badge(stages[h],X((h+.5)/4),343,h===j?shade:ash,83)
        txt('活塞位置随曲轴转角的变化',646,392,ash,19)
        return footer(`${num(720*t,1)}°   ·   第 ${j+1} 冲程   ·   ${stages[j]}   ·   ${state}`)
      }
      case 43: {
        const q = Math.round(200*t)-100, rad = Math.abs(q)/100, angle = Math.round(360*rad/pi)
        const color = q>0?'#c6540a':A
        const silver=c.createLinearGradient(201,0,699,0)
        ;['#b1c1d7','#eef6ff','#aac2da','#fbfcff','#8ca8cf'].forEach((k,j)=>silver.addColorStop(j/4,k))
        box(195,396,510,20,silver,10)
        box(204,399,492,4,A,2)
        const glass=c.createLinearGradient(207,0,693,0)
        ;['#98c2eb89','#eff6ff62','#9ed7ef48','#fbfcff9c','#81abde89'].forEach((k,j)=>glass.addColorStop(j/4,k))
        box(207,161,486,234,glass,58)
        l(450,87,450,210,'#b9772a',12)
        box(394,141,112,36,W,9)
        box(389,155,122,6,A,3)
        pearl(450,80,40,'#d89623')
        for(const side of [-1,1]){
          const x=450+side*151*sin(rad),y=210+151*cos(rad)
          l(450,210,x,y,'#a8751f',14);l(450,209,x,y-2,'#ffc95d',8)
          if(q){txt(q>0?'＋':'−',x+side*30,y-8,color,32);arrow(x,y-36,x+side*(22+42*rad),y-36,color,3)}
        }
        o(450,210,11,'#be8329')
        if(q){c.beginPath();c.arc(450,210,61,pi/2-rad,pi/2+rad);c.strokeStyle=A;c.lineWidth=2;c.stroke()}
        txt('绝缘塞',274,118,W,21);l(323,124,394,155,V,2)
        txt(q?'同号相斥':'放电后合拢',703,99,color,23)
        return footer(q?`两箔同带${q>0?'正':'负'}电 · 示意夹角 ${angle}°`:'无净电荷 · 金箔合拢')
      }
      case 44:
      case 45:
      case 46:
      case 47:
      case 48:
      case 49:
      case 51:
      case 52:
      case 54:
      case 55:
      case 56:
      case 57:
      case 98:
      case 108: {
        let value,
          r,
          U = 6,
          par = false,
          mode = i === 44 ? Math.min(2, Math.floor(3 * t)) : 1,
          R1 = 6,
          R2 = null,
          lamp = [44, 52, 57].includes(i),
          note = ''
        switch (i) {
          case 44:
            note = ['断路   ·   无电流', '通路   ·   灯亮', '短路   ·   电流危险'][mode]
            break
          case 45:
            R2 = 6
            par = t >= 0.5
            note = par ? '并联  ·  3 Ω  ·  2 A' : '串联  ·  12 Ω  ·  0.5 A'
            break
          case 46:
            R1 = 3 + 12 * t
            note = `电流表示数 ${n(6 / R1)} A`
            break
          case 47:
            par = true
            R1 = 12
            R2 = t > 0 ? 6 / t : Infinity
            note = `干路电流  0.5 A + ${n(t)} A = ${n(0.5 + t)} A`
            break
          case 48:
            U = 10 * t
            R1 = 10
            note = `电压表示数 ${n(U)} V    ·    电流 ${n(U / 10)} A`
            break
          case 49:
            R2 = 3 + 12 * t
            note = `U₁ = ${n(36 / (6 + R2))} V    ·    U₂ = ${n((6 * R2) / (6 + R2))} V`
            break
          case 51:
            R1 = 5
            R2 = 20 * t
            note = `总电阻 ${n(5 + R2)} Ω   ·   ${n(6 / (5 + R2))} A`
            break
          case 52:
            R2 = 12 * t
            note = `灯的功率 ${n(6 * (6 / (6 + R2)) ** 2)} W`
            break
          case 54:
            R1 = 10
            R2 = 2 + 20 * t
            note = `定值电阻电压 ${n(60 / (10 + R2))} V`
            break
          case 55:
            U = 1 + 4 * t
            R1 = 6
            note = `U = ${n(U)} V  ·  I = ${n(U / 6)} A`
            break
          case 56:
            par = true
            R2 = 2 + t * 16
            note = `总电阻 ${n((6 * R2) / (6 + R2))} Ω  ·  干路电流 ${n(1 + 6 / R2)} A`
            break
          case 57:
            U = 6 * t
            R1 = 12
            note = `实际功率 ${n((U * U) / 12)} W`
            break
          case 98:
            R1 = 10000
            R2 = 20000 - 18000 * t
            note = `光敏电阻 ${n(R2 / 1000)} kΩ  ·  ${n((6 * R2) / (R1 + R2))} V  ·  ${R2 > R1 ? '开灯' : '关灯'}`
            break
          case 108:
            R1 = 2
            R2 = 2 + 8 * t
            note = `电流 ${n(6 / (R2 + 2))} A   ·   端电压 ${n((6 * R2) / (R2 + 2))} V`
            break
        }
        const dual = R2 !== null
        let I = mode === 0 ? 0 : mode === 2 ? 10 : par ? U / R1 + U / R2 : U / (R1 + (R2 || 0))
        path(
          [
            [369, 359],
            [148, 359],
            [148, 136],
            [751, 136],
            [751, 359],
            [408, 359],
          ],
          W,
          4,
        )
        l(369, 312, 369, 406, A, 6)
        l(408, 333, 408, 385, A, 6)
        txt('+', 338, 316, A, 29)
        txt(`${n(U)} V`, 455, 396)
        if (par || mode === 2) l(148, 249, 751, 249, W, 4)
        if (mode === 0) {
          box(190, 119, 100, 34, dark)
          l(190, 136, 273, 85, W)
          o(190, 136, 5, W)
          o(290, 136, 5, W)
        }
        if (mode === 2) txt('短接', 450, 277, R)
        if (I > 0)
          for (let j = 0; j < 9; j++) {
            const x = 751 - ((j / 9 + p * Math.min(0.33, I * 0.2)) % 1) * 603
            if (x < 362 || x > 415) o(x, 359, 5, mode === 2 ? R : G)
          }
        for (let j = 0; j <= (dual ? 1 : 0); j++) {
          let x = par || !dual ? 450 : j ? 600 : 301,
            y = j && par ? 249 : 136,
            k = j ? B : A,
            rr = j ? R2 : R1
          box(x - 95, y - 27, 190, 54, k)
          txt(i === 55 ? 'Rₓ' : rr === Infinity ? '开路' : n(rr) + ' Ω', x, y, dark, 24)
          if (lamp && j === 0) {
            let glow = mode === 1 ? I * I * R1 : 0
            o(x, y - 67, 32, B + '22')
            pearl(x, y - 67, 14 + Math.sqrt(glow) * 7, glow > 0 ? B : '#7a8da0')
          } else
            txt(
              i === 108
                ? j
                  ? '外阻'
                  : '内阻'
                : i === 98 && j
                  ? '光敏电阻'
                  : i === 54 && j
                    ? '气敏电阻'
                    : par
                      ? n(U / rr) + ' A'
                      : j
                        ? 'R₂'
                        : 'R₁',
              x,
              y - 55,
              k,
            )
        }
        if ([48, 55].includes(i)) {
          path(
            [
              [301, 137],
              [301, 253],
              [600, 253],
              [600, 137],
            ],
            V,
            3,
          )
          o(450, 253, 32, dark)
          o(450, 253, 32, V, 3)
          txt('V', 450, 253, V)
        }
        if ([46, 55].includes(i)) {
          o(751, 247, 33, dark)
          o(751, 247, 33, G, 3)
          txt('A', 751, 247, G)
        }
        return footer(note)
      }
      case 50:
        return graph(1, 5, (x) => 2 * x, 10, 'Ω', '电阻 R = 2L')
      case 53:
        return graph(0, 10, (x) => x / 5, 2, 'A', '电流 I = U / 5')
      case 58:
        return graph(1, 9, (x) => 40 * x, 360, 'J', '通电 10 s   ·   热量 Q = I²Rt')
      case 59:
        return graph(0, 4, (x) => 10 * x * x, 160, 'J', '金属丝放热   ·   Q = 10I²')
      case 60:
      case 61: {
        let flip = i === 61 && t >= 0.5
        magnetic(291, 211, 318, flip)
        for (let j = 0; j < 4; j++) {
          let a = 78 + j * 31
          for (let d of [1, -1]) {
            let point = (z) => [450 - 130 * cos(pi * z), 240 + d * a * sin(pi * z)]
            path(series(60, point), V + 'bb', 2)
            let s = flip ? -1 : 1
            arrow(...point(0.48 * s + 0.5 * (1 - s)), ...point(0.56 * s + 0.5 * (1 - s)), A, 3)
            if (i === 60 && j === 3 && d === -1) {
              let [x, y] = point(t),
                q = Math.atan2(-a * cos(pi * t), 130 * sin(pi * t))
              arrow(x - 28 * cos(q), y - 28 * sin(q), x + 28 * cos(q), y + 28 * sin(q), B, 7)
            }
          }
        }
        if (i === 61) for (let j = 0; j < 10; j++) l(311 + j * 29, 207, 326 + j * 29, 275, '#ffd0a395', 5)
        return footer(
          i === 60
            ? `路径 ${n(100*t)}%   ·   北端${t < .49 ? '指向右上方' : t > .51 ? '指向右下方' : '水平向右'}`
            : `左端 ${flip ? 'S' : 'N'} 极  ·  右端 ${flip ? 'N' : 'S'} 极`,
        )
      }
      case 62: {
        const current=Math.round(t*100),on=current>=60,y=on?159:91
        // Separate conductors for the control coil and the switched load.
        txt('控制回路',232,59,A,23);txt('工作回路',678,59,W,23)
        path([[186,271],[186,314],[107,314],[107,211],[178,211]],A,4)
        path([[292,211],[345,211],[345,313],[276,313],[276,271]],A,4)
        box(141,266,177,64,W,13);txt(current+' mA',229,298,'#c3f6ff',30,159)
        box(169,175,139,71,'#354962',9);box(161,166,154,11,W,4);box(161,245,154,11,W,4)
        for(let k=0;k<12;k++)l(171+11*k,182,180+11*k,242,'#ec963b',8)
        l(127,365,412,365,faint,6);l(127,365,127+285*current/100,365,A,6);o(127+285*current/100,365,12,A);o(127+285*current/100,365,5,dark)
        for(const z of [0,60,100])txt(z+'',127+2.85*z,398,z===60?B:W,18)
        l(111,159,347,159+(y-159)*.64,W,13);o(111,159,12,B)
        l(334,159+(y-159)*.61,379,159+(y-159)*.73,A,16)
        l(382,159+(y-159)*.73,475,y,B,9);o(475,y,10,B)
        path([[475,174],[545,174],[545,310],[657,310],[657,261]],W,4)
        path([[433,159+(y-159)*.88],[433,80],[756,80],[756,214]],W,4)
        o(475,174,8,W);l(592,292,592,329,W,5);l(610,300,610,321,W,4)
        box(598,304,7,14,dark,0)
        txt('6 V',594,358,W,20);txt(on?'闭合':'断开',532,132,on?G:B,20)
        switchLamp(on)
        return footer(`控制电流 ${current} mA   ·   指示灯${on?'亮':'灭'}`)
      }
      case 97: {
        const fraction=Math.round(t*100)/100,closed=fraction<=.4,y=244+124*fraction
        const glass=c.createLinearGradient(0,107,0,198)
        ;['#93c6ed','#eff8ff','#d5e9fa','#fbfdff','#a0caec'].forEach((k,j)=>glass.addColorStop(j/4,k))
        txt('干簧管',344,70,W,24);box(145,107,400,91,glass,40)
        l(107,140,206,140,W,6);l(479,166,583,166,W,6)
        const p=closed?146:134,r=closed?160:172
        l(183,140,377,p,'#647790',9);l(506,166,311,r,'#647790',9)
        l(327,p+4,362,p+4,B,6);l(327,r-4,362,r-4,B,6)
        path([[107,140],[74,140],[74,37],[589,37],[589,140],[642,140]],V,3)
        path([[583,166],[606,166],[606,198],[642,198]],V,3)
        box(639,112,152,105,'#e7eeff',13);txt('检测电路',715,139,V,21);txt(closed?'触点闭合':'触点断开',715,178,W,21)
        arrow(712,227,712,269,V,3)
        const color=closed?'#8fa4bf':'#fd9827'
        o(713,323,46,'#e4edf9');o(713,323,36,W);pearl(713,323,29,color)
        txt(closed?'提示灯灭':'提示灯亮',713,400,closed?W:B,21)
        magnetic(220,y-29,248);arrow(507,219,507,393,A,3);txt('远离',553,359,A,20)
        return footer(`磁体${closed?'靠近':'远离'} · 簧片${closed?'闭合':'断开'} · 提示灯${closed?'灭':'亮'}`)
      }
      case 63:
      case 64:
      case 78:
      case 92:
      case 93:
      case 94:
      case 95:
      case 96:
      case 102: {
        if (i === 63)
          return graph(
            0,
            360,
            (x) => (x % 360 < 180 ? 1 : -1),
            1,
            '电流方向',
            '换向器   ·   每半圈改变一次电流方向',
            -1,
          )
        if (i === 64) return graph(-2, 2, (x) => x, 2, 'V', '电动势 E = BLv   ·   B = 1 T，L = 1 m', -2)
        if (i === 78 || i === 92)
          return graph(
            -1,
            1,
            (x) => -x,
            1,
            '相对值',
            i === 78
              ? '副线圈感应电动势   ·   横轴为原电流变化率'
              : '感应电流的磁场   ·   负值向外，正值向里',
            -1,
          )
        if (i === 93) return graph(0.1, 1.1, (x) => 1 / x, 10, 'V', '平均感应电动势   ·   E = NΔΦ / Δt')
        if (i === 94) return graph(0, 5, (x) => 3 * Math.exp(-x), 3, 'A', '切断电源后   ·   初始电流 3 A')
        if (i === 95) return graph(0, 360, (x) => 10 * sin(D * x), 10, 'V', '交变电动势   ·   峰值 10 V', -10)
        if (i === 96) return graph(50, 200, (x) => 0.12 * x, 24, 'V', '理想变压器   ·   U₂ = U₁ N₂ / N₁')
        return graph(2, 30, (x) => 6 * Math.exp(-10 / x), 6, 'V', '放电 1 s 后   ·   剩余电压')
      }
      case 65: case 67: return tape()
      case 69: case 77: return fallBench()
      case 71: return parallelogram()
      case 74: case 75: case 87: case 105: return flight()
      case 76: case 106: case 91: return rotaryLab()
      case 104: return lostEnergy()
      case 79: {
        const X=u=>140+615*u,Y=v=>378-44*v,dt=t*5,current=6*Math.exp(-dt),voltage=6-current
        for(let k=0;k<7;k++){
          l(X(0),Y(k),X(1),Y(k),faint,1);txt(k,105,Y(k),W,20,56)
        }
        for(let k=0;k<6;k++){
          const x=X(k/5);l(x,Y(6),x,Y(0),faint,1);txt(k===5?'5 s':k,x,406,W,20)
        }
        arrow(140,378,140,87,W,2);arrow(140,378,791,378,W,2)
        for(const [isU,color] of [[true,A],[false,B]]){
          const points=series(161,u=>[X(u),Y(isU?6*(1-Math.exp(-5*u)):6*Math.exp(-5*u))])
          path(points,color,5)
          const x=isU?252:566; l(x-54,52,x,52,color,6);txt(isU?'电压 / V':'电流 / mA',x+86,52,color,24)
        }
        dash(X(t),94,X(t),378,W,2);o(X(t),Y(current),11,B);o(X(t),Y(current),5,dark);o(X(t),Y(voltage),11,A);o(X(t),Y(voltage),5,dark)
        return footer(`${+dt.toFixed(2)} s · 电压 ${voltage.toFixed(2)} V · 电流 ${current.toFixed(2)} mA`)
      }
      case 80: case 81: case 84: return fineScale()
      case 82: return wireSection()
      case 85:
        return graph(0, 2, (x) => 3 - x, 3, 'V', '路端电压 U = E − Ir')
      case 90:{
        const nm=400+300*t,col=wavelength(nm),spacing=nm*.002,gap=72*spacing,X=450,top=102,bottom=264
        halo(X,271,428,31,'#3e617865');box(62,91,776,185,glint(62,776),13);box(68,96,764,175,'#08121c',9)
        const profile=c.createLinearGradient(0,top,0,bottom);profile.addColorStop(0,'#0a172beb');profile.addColorStop(.48,'#0a172b00');profile.addColorStop(1,'#0a172beb')
        c.save();c.beginPath();c.rect(75,top,750,bottom-top);c.clip()
        for(let j=-8;j<=8;j++){
          const u=X+j*gap
          c.globalAlpha=Math.exp(-.034*j*j)
          const light=c.createLinearGradient(u-gap/2,0,u+gap/2,0)
          for(let k=0;k<=16;k++)light.addColorStop(k/16,col+Math.round(255*sin(pi*k/16)**2).toString(16).padStart(2,'0'))
          box(u-gap/2,top,gap+.4,bottom-top,light,0)
        }
        c.globalAlpha=1;box(75,top,750,bottom-top,profile,0);c.restore()
        for(let x of [87,813])for(let y of [110,256])bolt(x,y,5.1)
        txt('中央亮纹',X,44,ink,22);arrow(X,62,X,108,ash,1.67)
        for(const u of [X,X+gap]){l(u,254,u,311,blue,1.8);o(u,254,3.3,paper)}
        arrow(X,298,X+gap,298,blue,2.3);arrow(X+gap,298,X,298,blue,2.3)
        txt(`间距 ${num(spacing,3)} mm`,X+gap+102,298,blue,21,169)
        txt('L = 1 m     d = 0.5 mm',225,300,ash,19)
        const hue=c.createLinearGradient(142,0,758,0)
        for(let j=0;j<=10;j++)hue.addColorStop(j/10,wavelength(400+30*j))
        box(142,355,616,15,hue,8);o(142+t*616,362.5,15,ink);o(142+t*616,362.5,12,paper);o(142+t*616,362.5,9,col)
        for(let j=0;j<=3;j++)txt(400+100*j+' nm',142+616*j/3,400,ash,18)
        return footer(`波长 ${num(nm,0)} nm   ·   条纹间距 ${num(spacing,3)} mm   ·   Δx = Lλ / d`)
      }
      case 101:{
        const E=1+4*t,K=E-2,k=wavelength(1240/E),U=472+356*t,Y=359-Math.max(K,0)*77
        halo(226,317,198,91,'#4477a231');box(68,136,305,252,grad(65,0,379,0,'#67b8d354','#eafcff68','#a4cadd36','#bae0f959','#27689255'),59)
        l(88,186,88,311,'#fff8',5);box(131,335,174,17,glint(131,174),5);box(157,353,123,9,grad(0,353,0,362,'#516b7d','#13233e'),3)
        lightSource(269,103,1.84,93)
        path([[257,99],[281,107],[236,335],[176,335]],k+'5a',1.3,k+'37')
        for(let j=0;j<16;j++){
          const z=frac(p*.901+.273*j),a=frac(j*.621)-.5
          l(269-63*z+(14+32*z)*a,105+219*z,266-63*z+(14+32*z)*a,114+219*z,k,4)
        }
        if(K>0)for(let j=0;j<16;j++){
          const z=frac(j*.621+p*.74*sqrt(K)),x=217+91*(frac(j*.327)-.5)+126*z*(frac(j*.441)-.5),y=323-151*z
          jewel(x,y,4.64,blue)
        }
        txt('阴极',218,408,ink,20);txt('逸出功 2 eV',131,99,ash,21)
        txt('最大初动能 / eV',548,72,ink,21);txt('Eₖ = hν − W',756,72,blue,21)
        for(let j=0;j<=4;j++){
          const X=472+89*j;l(X,121,X,359,'#dbe6ef',1);txt(j+1,X,383,ash,18)
          if(j<4){l(472,359-77*j,828,359-77*j,'#dbe6ef',1);txt(j,446,359-77*j,ash,18)}
        }
        l(472,123,472,359,ash,1.82);l(472,359,828,359,ash,1.82);box(473,127,88,231,'#e9dae54a',0)
        dash(561,121,561,359,amber,1.6);txt('阈值',516,174,amber,19)
        l(561,359,828,128,'#bdd0e3',2.7);if(K>=0)l(561,359,U,Y,blue,4.34)
        dash(U,121,U,359,blue,1.22);if(K>=0)handle(U,Y,blue);else{l(U-6,350,U,359,coral,2.31);l(U+6,350,U,359,coral,2.31)}
        handle(U,120,amber,7);txt('光子能量 / eV',650,411,ash,18)
        return footer(`光子 ${num(E)} eV   ·   ${K<0?'没有光电子':K===0?'恰好达到阈值   ·   最大初动能 0 eV':'最大初动能 '+num(K)+' eV'}`)
      }
      case 100: {
        const area=50+200*t,d=100/area,r=sqrt(area/pi)*16.91,x=225,y=234
        const edge=a=>r*(1+.072*sin(3*a)+.047*sin(5*a+.68)+.019*cos(11*a))*.99812
        halo(x,y+38,221,205,'#29496d55');o(x,y,192,glint(x-192,384));o(x,y,188,paper)
        const water=c.createRadialGradient(205,211,56,x,y,185)
        water.addColorStop(0,'#d8f2f8');water.addColorStop(.83,'#8cd3ee');water.addColorStop(1,'#399ac1');o(x,y,184,water)
        ring(x,y,178,-1.173,2.37,'#ffffffaa',3.1);ring(x,y,172,3.37,4.24,'#ffffff88',1.4)
        for(let j=0;j<792;j++){
          const a=2.39996*j+.73,k=175*sqrt(frac(j*.678081+.651)),v=Math.max(edge(a)+2,k)
          o(x+v*cos(a),y+v*sin(a),.4+frac(j*.288)*1.8,j%3?'#fffdf1ad':'#48767c55')
        }
        const pts=series(193,z=>{const a=z*tau;return [x+cos(a)*edge(a),y+sin(a)*edge(a)]})
        path(pts,'#b67922',2.13,grad(x-r,y+r,x+r,y-r,'#e5ba50d4','#ffe7a9df','#eebb55ed','#efcf7eed'))
        l(x,y,x+edge(0),y,'#ac6e15',1.26);handle(x+edge(0),y,coral);o(x,y,3,amber)
        txt(`${num(area,0)} cm²`,x,y-23,'#633602',24,124)
        const h=85*d,w=3.91*sqrt(area*10),L=654-w/2,E=654+w/2
        txt('油膜截面放大',661,63,ink,24);txt('油酸净体积 0.01 mm³',661,106,ash,19)
        box(457,333,389,67,grad(0,333,0,400,'#9bd3e9','#dceefa'),[1,1,8,8]);l(457,334,846,334,'#289dca',2);txt('水',653,367,sea,20)
        box(L,333-h,w,h,grad(0,333-h,0,333,'#fff4b7','#efc460','#e8a839'),[4,4,0,0]);l(L,333-h,E,333-h,amber,1.7)
        dash(E,333-h,825,333-h,amber,1);l(808,333-h,808,333,ink,2);l(799,333,817,333,ink,1.81);handle(808,333-h,blue,7)
        txt(`${num(d,3)} nm`,655,312-h,ink,22)
        return footer(`面积 ${num(area,0)} cm²   ·   膜厚约 ${num(d,3)} nm   ·   d ≈ V / S`)
      }
      case 107: return brakes()
      case 109: {
        let a = t * 10 - 5
        for (let j = 1; j <= 4 && a !== 0; j++) {
          let r = j * 45,
            q = -Math.sign(a) * p * 0.53 + j
          o(450, 237, r, `rgba(94,227,255,${0.2 + Math.abs(a) * 0.14})`, 3)
          arrow(
            450 + r * cos(q),
            237 + r * sin(q),
            450 + r * cos(q - Math.sign(a) * 0.18),
            237 + r * sin(q - Math.sign(a) * 0.18),
            A,
            4,
          )
        }
        o(450, 237, 24, W, 4)
        if (a > 0) o(450, 237, 7, W)
        if (a < 0) {
          l(439, 226, 461, 248, W)
          l(439, 248, 461, 226, W)
        }
        return footer(
          `${n(a)} A   ·   ${a === 0 ? '无电流磁场' : a > 0 ? '电流向外，磁场逆时针' : '电流向里，磁场顺时针'}`,
        )
      }
      case 110: {
        const X=264,Y=234,r=187,k=.518+.658*t,a=frac(.354+p*.088),u=Math.min(58,Math.floor(73*a)),key=key=>frac(22161.278*sin(2.781*key+31))
        halo(X+6,Y+9,232,218,'#254a7775');o(X,Y,r+13,glint(X-r-13,2*r+26));o(X,Y,r+7,'#243d55');o(X,Y,r+1,paper)
        const glass=c.createRadialGradient(X-53,Y-61,35,X,Y,r);glass.addColorStop(0,'#f1fafb');glass.addColorStop(.87,'#c4e2e8');glass.addColorStop(1,'#5396a7');o(X,Y,r,glass)
        c.save();c.beginPath();c.arc(X,Y,r,0,tau);c.clip()
        for(let j=0;j<156;j++){
          const x=X+(key(3*j)-.5)*385+k*3*sin(p*2+j),y=Y+(key(3*j+1)-.5)*385+k*3*sin(p*3+j*.3),radius=1.5+key(3*j+2)*7
          if(j%4===1)halo(x,y,radius,radius,'#38778169')
          else {oval(x,y,radius,radius*.8,'#528b9514','#4f7e8c33',.89);o(x+.54,y-1,radius*.48,'#f6fdff5a')}
        }
        let x=X+63*k,y=Y-18*k
        const track=[[x,y]]
        for(let j=0;j<58;j++){
          const dir=tau*key(2*j+8),s=k*(4+19*key(2*j+9));x+=s*cos(dir);y+=s*sin(dir);track.push([x,y])
        }
        path(track.slice(0,u+1),blue,2.35);for(let j=0;j<u;j+=4)o(...track[j],3.1,'#337797')
        const [A0,B0]=track[0],[U,V]=track[u];o(A0,B0,6.4,sea);o(A0,B0,2,paper)
        halo(U,V,20,20,'#d9771bcd');jewel(U,V,10,'#eb7f24');o(U,V,13.41,amber,1.3);c.restore()
        badge('同一悬浮微粒',641,93,ink,218);txt('等时间间隔采样',641,133,ash,20)
        l(539,183,566,183,blue,2);o(553,183,3.74,blue);txt('采样点连线',670,183,blue,20)
        o(553,224,7.1,sea);txt('初始位置',670,224,sea,20)
        jewel(553,265,9,'#ed8c28');txt('当前位置',670,265,amber,20)
        rail(507,341,799,t,blue);txt('较低',506,383,ash,18);txt('温度',654,383,ink,20);txt('较高',799,383,ash,18)
        return footer(`相对温度 ${num(100*t,0)}%   ·   已采样 ${u+1} 次   ·   轨迹为示意样本`)
      }
    }
  }
  const materials={31:['sub'],16:['weight'],17:['scale'],20:['weight'],21:['weight'],68:['weight'],82:['reel'],19:['magnet'],23:['grip'],24:['timber','weight'],26:['weight'],70:['timber','weight'],33:['cart'],34:['bob'],88:['bob','timer'],65:['ticker'],67:['ticker'],76:['dial'],106:['dial'],9:['laser'],11:['laser'],12:['laser'],13:['laser'],15:['eye'],89:['laser'],101:['laser'],3:['clock','pump'],2:['cart'],22:['cart'],72:['cart'],103:['cart'],73:['cart','cart-orange'],86:['cart','cart-orange'],18:['basalt']}
  draw.assets=i=>(materials[i]||[]).map(name=>'apparatus-'+name)
  const controls={}
  function area(ids,description,fn,increment){
    for(const id of ids)controls[id]=()=>({description,at:fn,increment})
  }
  function lane(ids,title,x1,x2,top=50,base=432){
    area(ids,title,(x,y,t,start)=>start&&(x<x1-43||x>x2+43||y<top||y>base)?undefined:(x-x1)/(x2-x1))
  }
  function elevator(ids,title,y1,y2,left=50,right=850){
    area(ids,title,(x,y,t,start)=>start&&(x<left||x>right||y<Math.min(y1,y2)-46||y>Math.max(y1,y2)+46)?undefined:(y-y1)/(y2-y1))
  }
  lane([0],'拖动表盘下方的气压刻度',475,799,323,432)
  lane([6,7],'沿右侧曲线选择加热进度',448,821,65,413)
  elevator([5],'上下拖动温度计，观察右侧放大刻度',386,86,105,498)
  controls[39]=()=>{
    let k=1
    return {description:'拖动任一温升计，比较水和油的温升',at(x,y,t,start){
      if(start){if(x<49||x>850||y<57||y>408)return;k=x<450?2:1}
      return (352-y)*k/258
    }}
  }
  lane([3],'沿抽气泵下方刻度调整空气量',520,804,142,427)
  lane([4],'拖动钢尺的橙色末端',480,780,35,272)
  controls[28]=()=>{
    let column=false
    return {description:'上下拖动汞柱顶端，或拖动气压刻度',at(x,y,t,start){
      if(start){if(x<184||x>856||y<36||y>427)return;column=x<471}
      return column?((358-y)/.3763-380)/380:(x-532)/286
    }}
  }
  lane([40],'左右拖动气室观察混合进程',131,769,74,414)
  for(const id of [41,99])controls[id]=()=>{
    let chart=false,offset=0
    const h=id===41?155/297:.8
    return {description:'上下拖动活塞，或在右侧曲线上取一点',at(x,y,t,start){
      if(start){if(x<60||x>860||y<18||y>422)return;chart=x>412
        const top=388-249*(id===41?1-t*h:.2+t*h)
        offset=y>=top-113&&y<=top?y-top:0
      }
      return chart?(x-464)/348:id===41?(y-offset-139)/(249*h):((388-y+offset)/249-.2)/h
    }}
  }
  area([42],'拖动右侧曲线，或点选其中一个冲程',(x,y,t,start)=>{
    if(start&&(x<427||x>866||y<151||y>388))return
    const h=(x-453)/386
    return y>=317?(Math.min(3,Math.max(0,Math.floor(4*h)))+.5)/4:h
  })
  controls[100]=()=>{
    let left=true
    return {description:'向外拖动油膜，或上下拖动截面旁的蓝点',at(x,y,t,start){
      if(start){if(x<39||x>865||y<40||y>426)return;left=x<437}
      if(!left)return (8500/Math.max(4,333-y)-50)/200
      const a=Math.atan2(y-234,x-225),r=Math.hypot(x-225,y-234)/(1+.072*sin(3*a)+.047*sin(5*a+.68)+.019*cos(11*a))/.99812
      return (pi*(r/16.91)**2-50)/200
    }}
  }
  lane([110],'拖动右侧温度刻度，比较微粒的足迹',507,799,285,409)
  lane([8],'拖动光屏底部的蓝点',464,756,49,416)
  for(const id of [9,11,89]){
    const slab=id===89,x0=slab?382:448,y0=slab?206:id===9?323:252
    area([id],'绕入射点转动光源',(x,y,t,start)=>{
      if(start&&(y>y0+13||x>x0+46)||Math.hypot(x-x0,y-y0)<18)return
      return (Math.atan2(x0-x,y0-y)/D-(slab?5:0))/(slab?60:75)
    })
  }
  area([10],'拖动实物或虚像，改变物距',(x,y,t,start)=>start&&(y<79||y>369)?undefined:(Math.abs(x-450)/103-.5)/2.5)
  lane([12],'沿导轨拖动接收屏',508,692,66,417)
  lane([13],'拖动焦点 F 改变焦距',469,673,67,358)
  controls[14]=()=>{
    let left=true
    return {description:'拖动物体，或移动接收屏找到实像',at(x,y,t,start){
      if(start){if(y<29||y>412||Math.abs(x-450)<102)return;left=x<450}
      const z=Math.max(15,Math.min(30,(left?450-x:x-450)/11.6));return ((left?z:10*z/(z-10))-15)/15
    }}
  }
  controls[15]=()=>{
    let focus=true,u=0,v=0
    return {description:'点矫正镜切换，或左右拖动焦点改变矫正程度',at(x,y,t,start){
      if(start){if(x<112||x>823||y<78||y>403)return;focus=x>495;u=x;v=t}
      if(!focus)return start?(t>=1?0:1):v+(x-u)/209
      const a=Math.max(.458,Math.min(.85,(x-580)/174)),b=1/1.087-1/(a+.629),d=1/1.087-1/(.85+.629)
      return b/(1-.931*b)*(1-.931*d)/d
    }}
  }
  lane([90],'在彩色光谱上选择波长',142,758,317,424)
  lane([101],'拖动图上光标，观察何时出现光电子',472,828,99,398)
  // All times are seconds. The 3D rigs, diagrams, replay and observations share
  // this single experiment. A pause or change of view never rewinds the clock.
  function trial(i,t){
    const number=(n,k=2)=>String(+n.toFixed(k)).replace('-','−')
    function timed(duration,at,middle=duration/2,name='一半',start='起点',end='终点'){
      return {duration,marks:[[0,start],[middle,name],[duration,end]],at(p){
        const time=Math.max(0,Math.min(duration,p||0))
        return {time,duration,f:time/duration,...at(time,time/duration)}
      }}
    }
    if(i===2){
      const duration=1+4*t,speed=2/duration
      return timed(duration,(time,f)=>({x:2*f,v:speed,reading:`用时 ${number(duration)} s · 已走 ${number(2*f)} m · 平均速率 ${number(speed)} m/s`}),duration/2,'中点')
    }
    if(i===22){
      const a=2*t,stop=a?4/a:Infinity
      function x(p){const time=Math.min(p,stop);return time*(4-.5*a*time)}
      return timed(4,time=>{
        const stopped=time>=stop,v=stopped?0:4-a*time
        return {a,x:x(time),end:x(4),stop,v,stopped,reading:`减速度 ${number(a)} m/s² · 已走 ${number(x(time))} m · ${stopped?'已停止':`速度 ${number(v)} m/s`}`}
      },stop<4?stop:2,stop<4?'停车':'2 秒','释放','4 秒')
    }
    if(i===19){
      // A smooth turn in the vicinity of the magnet, straight stretches on either side.
      const q=z=>Math.max(0,Math.min(1,(z-.21)/.58)),shift=z=>t*(.58*(q(z)**2+(cos(2*pi*q(z))-1)/(2*pi*pi))+2*Math.max(0,z-.79))
      return {...timed(3,(time,f)=>({shift:shift(f),tangent:t*(2*q(f)-sin(2*pi*q(f))/pi),reading:t?`吸引强度 ${number(t*100)}% · ${f<=.21?'沿原方向出发':'向磁铁一侧偏转'}`:'磁铁移开 · 铁球沿直线前进'}),1.5,'经过磁铁','出发','末端'),shift,illustration:true}
    }
    if(i===24||i===70){
      const start=i===70,N=start?20:5+20*t,side=10*t,sliding=!start||side>6,f=start?(sliding?4:side):.3*N
      const pull=start?side:f,a=start?(pull-f)/2:0,state=start?sliding?'滑动摩擦':side===6?'最大静摩擦':'静摩擦':'匀速滑动'
      const reading=start?`${state} · 拉力 ${number(pull)} N · 摩擦力 ${number(f)} N`:`支持力 ${number(N)} N · 摩擦力 ${number(f)} N · 方向向左`
      return timed(start?1:2,time=>({N,sliding,pull,friction:f,a,state,reading,x:start?a*time*time/2:time,v:start?a*time:1}),start?.5:1,start?'半秒':'1 秒','起点',start?'1 秒':'2 秒')
    }
    if(i===107){
      const cuts=Math.round(t*6)
      // A qualitative, underdamped comparison, released from rest. All plates
      // have the same initial angle, length and undamped natural frequency.
      const swing=(time,n)=>{
        const gamma=1.15/(1+n*1.35),w0=4.3,w=sqrt(w0*w0-gamma*gamma)
        return 26*D*Math.exp(-gamma*time)*(cos(w*time)+gamma/w*sin(w*time))
      }
      return {...timed(6,time=>({cuts,solid:swing(time,0),angle:swing(time,cuts),reading:`狭缝 ${cuts} 条 · ${cuts?'涡流回路受限，摆幅衰减较慢':'完整金属板，摆幅衰减较快'}`}),3,'比较','释放','末端'),swing,illustration:true}
    }
    if(i===31){
      const mass=80+40*t,net=(100-mass)*10,a=net/mass,state=net>0?'上浮':net<0?'下沉':'悬浮'
      return timed(1,time=>{
        const dy=a*time*time/2
        return {mass,net,a,state,dy,v:a*time,reading:`总质量 ${number(mass)} t · ${net?'合力向'+(net>0?'上':'下')+' '+number(Math.abs(net))+' kN':'合力为零'} · ${!time&&net?'静止释放':state}${time&&net?' '+number(Math.abs(dy),3)+' m':''}`}
      },.5,'半秒','释放','1 秒')
    }
    if(i===33){
      const v=5*t,energy=v*v
      return timed(1,time=>({v,x:v*time,energy,reading:`质量 2 kg · 速度 ${number(v)} m/s · 动能 ${number(energy)} J`}),.5,'半秒','出发','1 秒')
    }
    if(i===88){
      const length=.25+t,period=2*pi*sqrt(length/9.8)
      return timed(20*period,time=>{
        const cycles=time/period,completed=Math.min(20,Math.floor(cycles+1e-10))
        return {length,period,completed,theta:8*D*cos(2*pi*cycles),reading:`摆长 ${number(length)} m · 周期 ${number(period,3)} s · 已完成 ${completed} 次 · 20 次用时 ${number(20*period)} s`}
      },period,'1 次','起摆','20 次')
    }
    if(i===76||i===106){
      const r=i===106?.25+t:1,w=i===76?1+3*t:2,period=2*pi/w,v=w*r,f=w*v
      return timed(period,(_,z)=>({r,w,speed:v,force:f,theta:.49+2*pi*z,reading:`半径 ${number(r)} m · 角速度 ${number(w)} rad/s · 向心力 ${number(f)} N`}),period/4,'¼ 圈','起点','1 圈')
    }
    if(i===73){
      const a=.5+2*t
      return timed(2,time=>({a,x:time*time/2,y:a*time*time/2,v:time,w:a*time,reading:`乙车 ${number(a)} m/s² · 甲 ${number(time*time/2)} m · 乙 ${number(a*time*time/2)} m`}),1,'1 秒','出发','2 秒')
    }
    if(i===72||i===103){
      const m=i===72?1+3*t:2,F=i===72?6:10*t,a=F/m
      return timed(1,time=>({m,F,a,x:.5*a*time*time,v:a*time,reading:`合力 ${number(F)} N · 质量 ${number(m)} kg · 加速度 ${number(a)} m/s²`}),.5,'半秒','出发','1 秒')
    }
    if(i===86){
      const initial=1+6*t,contact=2.96/initial,after=initial/3
      return timed(contact+8.4/initial,time=>{
        const hit=time>=contact,move=hit?(time-contact)*after:0,v=hit?after:initial,w=hit?after:0
        const kinetic=.5*v*v+w*w,loss=hit?initial*initial/3:0
        return {initial,contact,after,hit,x:hit?2.96+move:initial*time,y:4.16+move,v,w,kinetic,loss,reading:`${hit?'粘连后':'碰撞前'} · 甲 ${number(v,3)} m/s · 乙 ${number(w,3)} m/s · 总动量 ${number(initial)} kg·m/s`}
      },contact,'粘连','碰前','碰后')
    }
    if([74,75,87,105].includes(i)){
      const pair=i===87,h=i===105?1+8*t:pair?.8:5,dt=Math.sqrt(h/5),v=pair?.5*t/dt:i===105?5:2+8*t,w=pair?(1-.5*t)/dt:0
      const range=dt*v,other=dt*w
      return timed(dt,(time,f)=>({h,v,w,range,other,x:v*time,x2:w*time,y:h*f*f,vy:10*time,
        reading:pair?`射程 · 甲 ${number(range)} m · 乙 ${number(other)} m · 合计 1 m`:i===75?`初速 ${number(v)} m/s · 每 0.2 s 水平前进 ${number(v*.2)} m · 射程 ${number(range)} m`:i===74?`初速 ${number(v)} m/s · 两球均下落 ${number(h*f*f)} m · ${f>=1?'同时落地':'高度相同'}`:`高度 ${number(h)} m · 飞行 ${number(dt,3)} s · 射程 ${number(range)} m`}),i===75?.6:dt*.5,i===75?'0.6 秒':'半程时间','抛出','落地')
    }
  }
  draw.trial=trial
  for(const j of [2,22,72,73,86,103])lane([j],`沿下方刻度调整${({2:'用时',22:'减速度',72:'质量',73:'乙车加速度',86:'初速',103:'合力'})[j]}`,246,664,365,437)
  lane([74,75],'拖动上方刻度改变初速',338,651,12,82)
  controls[87]=()=>{
    let top=false
    return {description:'移动蓝色落点，或沿上方刻度调整',at(x,y,t,start){
      if(start){top=y<92;if(top?(x<296||x>697):(y<326||y>434||x<225||x>480))return}
      return top?(x-338)/313:(x-266)/175
    }}
  }
  controls[105]=()=>{
    let plot=false
    return {description:'上下拖动发射台，或沿右图选高度',at(x,y,t,start){
      if(start){plot=x>473;if(plot?(x>850||y<66||y>380):(x<49||x>267||y<55||y>390))return}
      return plot?((x-541)/255*9-1)/8:((382-y)/32.4-1)/8
    }}
  }
  lane([65,67],'沿蓝色刻度拖动',421,792,120,228)
  controls[33]=()=>{
    let plot=false
    return {description:'拖动速度刻度或右侧图线',at(x,y,t,start){
      if(start){plot=x>540;if(plot?(x<548||x>866||y<57||y>384):(x<62||x>501||y<332||y>444))return}
      return plot?(x-606)/220:(x-106)/358
    }}
  }
  for(const j of [69,77])controls[j]=()=>{
    let graph=false,potential=false
    return {description:j===69?'移动下落球或沿右图读取时间':'上下拖动金属球或能量柱',at(x,y,t,start){
      if(start){graph=x>399;potential=x>643;if(graph?(x>857||y<61||y>400):(x<83||y<38||y>427))return}
      return !graph?(j===69?sqrt(Math.max(0,(y-75)/314)):(y-75)/314):j===69?(x-484)/321:potential?(y-133)/219:(352-y)/219
    }}
  }
  area([34],'沿圆弧拖动摆球',(x,y,t,start)=>start&&(x<41||x>516||y<117||y>413)?undefined:(40+Math.atan2(x-278,y-75)/D)/80)
  controls[88]=()=>{
    let ruler=false
    return {description:'沿刻度或拖动摆球调整摆长',at(x,y,t,start){
      if(start){ruler=x<217;if(x<91||x>431||y<102||y>436)return}
      return ((ruler?y-75:Math.hypot(x-278,y-75))/252-.25)
    }}
  }
  for(const j of [76,91,106])controls[j]=()=>{
    let orbit=false
    return {description:j===76?'沿右侧刻度改变转速':j===91?'沿半径移动电子束，或调节右侧磁场':'沿径向移动蓝球或拖动右侧刻度',at(x,y,t,start){
      const r=Math.hypot(x-256,y-243)
      if(start){orbit=x<459;if(orbit?(j===76||r>203):(x>862||y<104||y>224))return}
      return !orbit?(x-489)/323:j===106?r/118-.25:(162/Math.max(1,r)-1)/3
    }}
  }
  lane([104],'拖动橙色滑块改变阻力损耗',204,587,350,445)
  function forceBench(i,t){
    const N=k=>String(+k.toFixed(3)).replace('-','−')
    if(i===26){
      const area=20+80*t,pressure=200/area
      return {area,pressure,depth:Math.sqrt(pressure/10),reading:`压力 20 N · 面积 ${N(area)} cm² · 压强 ${N(pressure)} kPa`}
    }
    if(i===66){const pull=8*t;return {pull,reading:`甲 ${N(pull)} N · 乙 ${N(pull)} N · 作用在不同物体上`}}
    if(i===71){
      const half=t*pi/2,x=5*cos(half),y=5*sin(half),net=t===1?0:2*x
      return {half,x,y,net,reading:`夹角 ${N(180*t)}° · 每股 5 N · 合力 ${N(net)} N`}
    }
    if(i===23||i===25){
      const a=i===23?-5:4,b=i===23?10*t:16*t-8,net=a+b,direction=Math.abs(net)<1e-8?'合力为零':`合力向${net>0?'右':'左'} ${N(Math.abs(net))} N`
      return {a,b,net,direction,reading:i===23?`左拉 5 N · 右拉 ${N(b)} N · ${direction}`:`第二个力 ${N(b)} N · ${direction}`}
    }
  }
  draw.forceBench=forceBench
  controls[19]=()=>{
    let slider=false,startY,initial
    return {description:'上下移动磁铁，或沿底部刻度改变吸引作用',at(x,y,t,start){
      if(start){slider=y>=366;if(slider?(x<170||x>733):(x<357||x>544||y<22||y>233))return;startY=y;initial=t}
      return slider?(x-226)/453:initial+(y-startY)/98
    }}
  }
  for(const j of [23,25])controls[j]=()=>{
    let slider=false
    return {description:j===23?'拖动右侧拉力箭头或下方刻度':'横向移动第二个力的箭头或下方刻度',at(x,y,t,start){
      if(start){slider=y>365;if(slider?(x<193||x>702):j===23?(x<410||x>811||y<81||y>181):(x<178||x>797||y<147||y>256))return}
      return slider?(x-244)/402:j===23?(x-450)/320:(x-226)/528
    }}
  }
  for(const j of [24,70])controls[j]=()=>{
    let graph=false
    return {description:j===70?'在图上选拉力，或拖动木块下方刻度':'沿右图或下方刻度改变支持力',at(x,y,t,start){
      if(start){graph=x>471;if(graph?(x>851||y<62||y>379):(x<60||x>436||y<365||y>448))return}
      return graph?(x-525)/(j===70?280:291):(x-98)/296
    }}
  }
  controls[26]=()=>{
    let graph=false,side=1
    return {description:'拖动挡块改变受力面积，或在右图选点',at(x,y,t,start){
      if(start){graph=x>469;side=x<236?-1:1;if(graph?(x>850||y<63||y>375):(x<53||x>424||y<194||y>377))return}
      return graph?(x-530)/285:((x-236)*side+7-1.51*20)/(1.51*80)
    }}
  }
  controls[66]=()=>{
    let slider=false,initial,x0,side
    return {description:'向两侧拉测力计，或拖动底部刻度',at(x,y,t,start){
      if(start){slider=y>363;if(slider?(x<199||x>694):(x<22||x>878||y<97||y>274))return;initial=t;x0=x;side=x<450?-1:1}
      return slider?(x-254)/392:initial+(x-x0)*side/111
    }}
  }
  controls[71]=()=>{
    let graph=false
    return {description:'沿半圆转动任一手柄，或拖动右图读夹角',at(x,y,t,start){
      if(start){graph=x>459;const d=Math.hypot(x-115,y-229);if(graph?(x>851||y<52||y>375):(x<61||d<33||d>214))return}
      return graph?(x-516)/295:2*Math.atan2(Math.abs(y-229),x-115)/pi
    }}
  }
  controls[107]=()=>{
    let slider=false,x0,initial
    return {description:'左右拖动右侧铜板或下方刻度，改变狭缝数',at(x,y,t,start){
      if(start){slider=y>=375;if(slider?(x<189||x>723):(x<488||x>841||y<116||y>314))return;x0=x;initial=t}
      return slider?(x-239)/422:initial+(x-x0)/173
    }}
  }
  lane([1],'沿钢尺移动黄铜条右端',306,738,80,356)
  lane([83],'沿尺面拖动铜丝右端',270,810,81,356)
  controls[16]=()=>{
    let slider=false,origin,startY
    return {description:'上下拖动右盘或移动底部的质量刻度',at(x,y,t,start){
      if(start){slider=y>379;if(slider?(x<193||x>711):(x<583||x>814||y<85))return;origin=t;startY=y}
      return slider?(x-244)/412:origin+(y-startY)/120
    }}
  }
  controls[17]=()=>{
    let mode,old,Y
    return {description:'拖动铝块、底部刻度或右侧图线改变体积',at(x,y,t,start){
      if(start){mode=x>451?2:y>363?1:0;if(mode===2?(x<469||x>857||y<61||y>382):mode===1?(x<42||x>414||y>442):(x<81||x>385||y<36))return;Y=y;old=t}
      return mode===2?(x-522)/299:mode===1?(x-85)/291:Math.max(0,Math.cbrt(old)+(Y-y)/119)**3
    }}
  }
  elevator([18],'上下拖动右边的水面，反求石块体积',215.75,100.25,487,798)
  for(const j of [20,21,68])controls[j]=()=>{
    let graph=false,delta
    return {description:'上下移动挂钩，或拖动图线上的读数点',at(x,y,t,start){
      if(start){graph=x>459;if(graph?(x<465||x>853||y<54||y>371):(x<135||x>421||y<112||y>435))return;delta=x<260?y-184-t*158:0}
      return graph?(x-519)/296:(y-184-delta)/158
    }}
  }
  controls[80]=()=>{
    let slider=false,old,X
    return {description:'左右拖动下方游标，或选择对齐格数',at(x,y,t,start){
      if(start){slider=y>346;if(slider?(x<196||x>703||y>432):(x<152||x>847||y<204))return;X=x;old=t}
      return slider?(x-249)/402:old+(x-X)/54
    }}
  }
  controls[81]=()=>{
    let old,Y
    return {description:'向上拖动微分筒，增加旋转格数',at(x,y,t,start){
      if(start){if(x<365||x>863||y<39||y>409)return;old=t;Y=y}
      return old+(Y-y)/309
    }}
  }
  controls[82]=()=>{
    let graph=false
    return {description:'拉动圆形截面的蓝点，或沿图线改变直径',at(x,y,t,start){
      const r=Math.hypot(x-231,y-230)
      if(start){graph=x>455;if(graph?(x<472||x>857||y<69||y>380):r>186)return}
      return graph?(x-525)/289:(r/126-.2)/.8
    }}
  }
  area([84],'沿表盘拖动指针',(x,y,t,start)=>start&&(Math.hypot(x-450,y-404)<89||y>382||x<66||x>832)?undefined:.5+Math.atan2(x-450,404-y)/(.6*pi))
  for(const j of [27,29,32])controls[j]=()=>{
    let graph=false,origin,Y,relative=false
    return {description:j===27?'沿水深标尺下移探头，或拖动右图读数点':j===29?'上下拖动木块，或在右图选浸入比例':'上下拖动密度计，或沿右图调整密度',at(x,y,t,start){
      if(start){graph=x>459;if(graph?(x<478||x>855||y<64||y>382):(x<54||x>431||y<43||y>413))return;origin=t;Y=y;relative=x>153&&j!==27}
      if(graph)return j===27?(x-535)/277:j===29?(x-524)/289:(x-512)/302
      if(j===27)return (y-137)/231
      if(j===29)return relative?origin+(y-Y)/125:(y-200)/125
      return (80000/Math.max(1,80000/(800+400*origin)+(y-Y)/2.83)-800)/400
    }}
  }
  lane([30],'拖动样液刻度，比较两个力的大小',235,661,360,444)
  controls[31]=()=>{
    let slider=false
    return {description:'沿潜艇压载舱或下方刻度改变总质量',at(x,y,t,start){
      if(start){slider=y>361;if(slider?(x<65||x>520||y>441):(x<175||x>381||y<154||y>328))return}
      return slider?(x-106)/372:(x-203)/148
    }}
  }
  draw.surface=i=>controls[i]?.()
  window.OrbitSubject('physics', rows, draw)
})()
