import type { Illustration } from '../types'
import { activityPoses } from './activities'
import { anklesHipsPoses } from './anklesHips'
import { backCorePoses } from './backCore'
import { moreCorePoses } from './moreCore'
import { moreLegsPoses } from './moreLegs'
import { morePlyometricsPoses } from './morePlyometrics'
import { morePullPoses } from './morePull'
import { morePushPoses } from './morePush'
import { moreQigongPoses } from './moreQigong'
import { moreAnklesPoses, moreMobilityPoses } from './moreMobility'
import { plyometricsPoses } from './plyometrics'
import { qigongPoses } from './qigong'
import { strengthPoses } from './strength'

export const illustrations: Record<string, Illustration> = {
  ...qigongPoses,
  ...backCorePoses,
  ...anklesHipsPoses,
  ...strengthPoses,
  ...plyometricsPoses,
  ...moreCorePoses,
  ...moreLegsPoses,
  ...morePlyometricsPoses,
  ...morePullPoses,
  ...morePushPoses,
  ...moreQigongPoses,
  ...moreMobilityPoses,
  ...moreAnklesPoses,
  ...activityPoses,
}
