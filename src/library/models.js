import {foldedBox,surfacePath,coneNet} from './rigs/geometry.js'
export const models={'math-1':foldedBox,'math-5':surfacePath,'math-10':coneNet}
import {prism,lens,pinhole,normalRays,mirrorObject} from './rigs/optics.js'
Object.assign(models,{'physics-8':pinhole,'physics-9':normalRays,'physics-10':mirrorObject,'physics-11':normalRays,'physics-12':prism,'physics-13':lens,'physics-14':lens,'physics-89':normalRays})
import {spring,pendulum,lever,pulleys} from './rigs/mechanics.js'
function add(group,ids,make){for(const id of ids)models[group+'-'+id]=make}
add('physics',[20,21,68],spring);add('physics',[34,88],pendulum);add('physics',[16,35],lever);add('physics',[37],pulleys)
import {carriage,horizontalThrow,drop,rotation} from './rigs/motion.js'
add('physics',[2,86],carriage);add('physics',[74,75,105],horizontalThrow);add('physics',[69,77],drop);add('physics',[76,106,91],rotation)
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
import {vernier,micrometer,pointerMeter} from './rigs/metrology.js'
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
