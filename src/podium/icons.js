import { createElement, PencilLine, Shuffle, LockKeyhole, Users, UserRound, Star, ListPlus, Timer, Search, Trophy, Ellipsis, GraduationCap, Coffee, Minus, FileUp, PackageOpen, BookOpen, FileText, ScanEye, ArrowLeftRight, ChartSpline, Circle, MousePointer2, ArrowUpRight, Eraser, Trash2, MousePointerClick, ScanSearch, Camera, GalleryHorizontalEnd, ChevronUp, ChevronDown, Check, X, Undo2, Redo2, Download, Highlighter, BookOpenCheck, SlidersHorizontal, MonitorPlay, Play, Pause, Maximize, Minimize, Columns2, Lightbulb, ArrowLeft, ArrowRight, Eye, Box, Plus, RotateCcw, Expand, ScanLine, ChevronLeft, ChevronRight } from 'lucide'
import { esc } from '../offline.js'

const symbols={ pen:PencilLine, color:Circle, hand:MousePointer2, arrow:ArrowUpRight, erase:Eraser,
  clear:Trash2, laser:MousePointerClick, spot:ScanSearch, save:Camera, pictures:GalleryHorizontalEnd,
  up:ChevronUp, down:ChevronDown, ok:Check, close:X, undo:Undo2, redo:Redo2, download:Download,
  highlight:Highlighter, book:BookOpenCheck, settings:SlidersHorizontal, teach:MonitorPlay, play:Play,
  pause:Pause, expand:Maximize, shrink:Minimize, dual:Columns2, idea:Lightbulb, back:ArrowLeft,
  next:ArrowRight, eye:Eye, box:Box, add:Plus, reset:RotateCcw, fit:Expand, scan:ScanLine,
  shuffle:Shuffle,locked:LockKeyhole,people:Users,person:UserRound,star:Star,addStep:ListPlus,timer:Timer,search:Search,score:Trophy,more:Ellipsis,school:GraduationCap,coffee:Coffee,minus:Minus,upload:FileUp,pack:PackageOpen,library:BookOpen,paper:FileText,observe:ScanEye,swap:ArrowLeftRight,curve:ChartSpline,earlier:ChevronLeft, later:ChevronRight }
const cache = new Map()
export function icon(name, size=20) {
  const key=name+'-'+size
  if(!cache.has(key))cache.set(key,createElement(symbols[name], {width:size,height:size,'stroke-width':1.85,'aria-hidden':true}).outerHTML)
  return cache.get(key)
}
export function podiumButton(action, glyph, label, words=false) {
  return `<button type="button" class="pd-button" data-podium="${action}" title="${esc(label)}" aria-label="${esc(label)}">${glyph?icon(glyph):''}${words?`<span>${esc(words===true?label:words)}</span>`:''}</button>`
}
