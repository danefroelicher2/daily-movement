import type { Illustration } from '../types'
import { activityPoses } from './activities'
import { anklesHipsPoses } from './anklesHips'
import { backCorePoses } from './backCore'
import { plyometricsPoses } from './plyometrics'
import { qigongPoses } from './qigong'
import { strengthPoses } from './strength'

export const illustrations: Record<string, Illustration> = {
  ...qigongPoses,
  ...backCorePoses,
  ...anklesHipsPoses,
  ...strengthPoses,
  ...plyometricsPoses,
  ...activityPoses,
}
