import {parabola} from './rigs/parabola.js'
import {pythagoras} from './rigs/dissection.js'
import {harbour} from './rigs/harbour.js'
import {greenhouse} from './rigs/glasshouse.js'
import {foldedBox,surfacePath,coneNet} from './rigs/geometry.js'
export const models={'math-3':pythagoras,'math-7':parabola,'math-6':harbour,'math-9':greenhouse,'math-1':foldedBox,'math-5':surfacePath,'math-10':coneNet}
import {prism,lens,pinhole,normalRays,mirrorObject} from './rigs/optics.js'
Object.assign(models,{'physics-8':pinhole,'physics-9':normalRays,'physics-10':mirrorObject,'physics-11':normalRays,'physics-12':prism,'physics-13':lens,'physics-14':lens,'physics-89':normalRays})
import {spring,pendulum,lever,pulleys} from './rigs/mechanics.js'
function add(group,ids,make){for(const id of ids)models[group+'-'+id]=make}
add('physics',[20,21,68],spring);add('physics',[34,88],pendulum);add('physics',[16,35],lever);add('physics',[37],pulleys)
import {carriage,horizontalThrow,drop,rotation} from './rigs/motion.js'
add('physics',[2,22,33,72,73,86,103],carriage);add('physics',[74,75,87,105],horizontalThrow);add('physics',[69,77],drop);add('physics',[76,106,91],rotation)
import {pressureDepth,buoyancy,submarine,hydrometer,measureRock} from './rigs/fluids.js'
add('physics',[18],measureRock);add('physics',[27],pressureDepth);add('physics',[29,30],buoyancy);add('physics',[31],submarine);add('physics',[32],hydrometer)
import {gases,gasCylinder,engine} from './rigs/thermal.js'
add('physics',[40],gases);add('physics',[41,99],gasCylinder);add('physics',[42],engine)
import {magnetic,circles} from './rigs/fields.js'
add('physics',[60,61],magnetic);add('physics',[92,109],circles)
import {rotatingCoil,slidingRod,transformer} from './rigs/machines.js'
add('physics',[63,95],rotatingCoil);add('physics',[64],slidingRod);add('physics',[78,96],transformer)
import {molecule,rearrange} from './rigs/molecular.js'
add('chem',[58,59,72,77],molecule);add('chem',[19],rearrange)
import {rockLayers,contour} from './rigs/landscape.js'
add('geo',[14,15],rockLayers);add('geoPlus',[8],rockLayers);add('geo',[2],contour)
import {valley,soil} from './rigs/landscape.js'
add('geo',[16],valley);add('geoPlus',[10],soil)
import {coordinates,seasons} from './rigs/globe.js'
add('geo',[0],coordinates);add('geoPlus',[2,9],coordinates);add('geo',[1],seasons)
import {osmosis,membrane} from './rigs/cell.js'
add('bio',[0],osmosis);add('bio',[1],membrane)
import {division} from './rigs/cell.js'
add('bio',[3],division)
import {circuits} from './rigs/circuits.js'
import {electricLessons} from './rigs/electricity.js'
add('physics',electricLessons,circuits)
import {vernier,micrometer,pointerMeter,steelRule,precisionScale} from './rigs/metrology.js'
add('physics',[1,83],steelRule);add('physics',[17],precisionScale)
add('physics',[80],vernier)
add('physics',[81],micrometer)
add('physics',[84],pointerMeter)
import {electroscope,relay,doorContact} from './rigs/switchgear.js'
add('physics',[43],electroscope)
add('physics',[62],relay)
add('physics',[97],doorContact)
import {charging} from './rigs/charge.js'
add('physics',[79],charging)
import { cycle } from './rigs/watershed.js'
add('geo',[25],cycle)
import {summit} from './rigs/summit.js'
add('geo',[22],summit)
import {channel,sluice} from './rigs/channel.js'
add('geo',[8],channel)
add('geoPlus',[0],sluice)
import {rainfall} from './rigs/rainfall.js'
add('geo',[10],rainfall)
add('geoPlus',[13],rainfall)
import {solutionLab,sampleChanges,dilution,indicator} from './rigs/solutions.js'
add('chem',Object.keys(sampleChanges),solutionLab)
add('chem',[25],dilution);add('chem',[32],indicator)
import {bell,separation,candles,soda,fountain,filtration} from './rigs/gas-lab.js'
add('chem',[0,1],bell);add('chem',[4],separation);add('chem',[7],candles);add('chem',[8],soda)
add('chem',[53,88],fountain);add('chem',[26],filtration)
import {galvanic,electrolysis,corrosion} from './rigs/electrochemistry.js'
add('chem',[49,66,91],galvanic);add('chem',[67],electrolysis);add('chem',[70],corrosion)
import {tides,solarTerms,skyArc} from './rigs/astronomy.js'
add('geo',[9],solarTerms);add('geo',[11],skyArc);add('geo',[26],tides)
import {meander,coastalRisk} from './rigs/coasts.js'
add('geoPlus',[1],meander);add('geoPlus',[7],coastalRisk)
import {valleyWind} from './rigs/weather.js'
import {formation,dissolution} from './rigs/karst.js'
add('geoPlus',[11],valleyWind);add('geoPlus',[6],formation);add('geo',[24],dissolution)
import {heating,decompression,twoLiquids} from './rigs/calorimetry.js'
add('physics',[0],decompression);add('physics',[6,7],heating);add('physics',[39],twoLiquids)
import {bellJar,steelStrip} from './rigs/acoustics.js'
add('physics',[3],bellJar);add('physics',[4],steelStrip)
import {barometer,oilFilm} from './rigs/matter.js'
add('physics',[28],barometer);add('physics',[100],oilFilm)
import {eye} from './rigs/vision.js'
add('physics',[15],eye)
import {doubleSlit,photoelectric} from './rigs/photons.js'
add('physics',[90],doubleSlit);add('physics',[101],photoelectric)
import {frictionBlock,foam,dynamometers,resultant} from './rigs/forces.js'
add('physics',[24,70],frictionBlock);add('physics',[26],foam);add('physics',[66],dynamometers);add('physics',[71],resultant)
import {magneticTrack,magneticBrake} from './rigs/deflection.js'
add('physics',[19],magneticTrack);add('physics',[107],magneticBrake)
