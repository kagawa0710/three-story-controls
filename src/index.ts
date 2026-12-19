import { Damper } from './Damper'
import type { DamperValues, DamperProps } from './Damper'

import { CameraRig, CameraAction, RigComponent, Axis } from './CameraRig'
import type {
  ActionAxes,
  TranslateGuide,
  CameraMoveStartEvent,
  CameraMoveUpdateEvent,
  CameraMoveEndEvent,
} from './CameraRig'

import { BaseAdaptor } from './adaptors/BaseAdaptor'
import type { DiscreteEvent, ContinuousEvent, IntertiaCompleteEvent } from './adaptors/BaseAdaptor'

import { KeyboardAdaptor } from './adaptors/KeyboardAdaptor'
import type {
  KeyboardAdaptorProps,
  KeyboardAdaptorType,
  KeyboardAdaptorDiscreteEvent,
  KeyboardAdaptorContinuousEvent,
  KeyMapping,
} from './adaptors/KeyboardAdaptor'

import { PointerAdaptor } from './adaptors/PointerAdaptor'
import type { PointerAdaptorProps, PointerAdaptorEvent } from './adaptors/PointerAdaptor'
import { ScrollAdaptor } from './adaptors/ScrollAdaptor'
import type { ScrollAdaptorProps, ScrollAdaptorEvent } from './adaptors/ScrollAdaptor'
import { SwipeAdaptor } from './adaptors/SwipeAdaptor'
import type { SwipeAdaptorProps, SwipeAdaptorEvent } from './adaptors/SwipeAdaptor'
import { WheelAdaptor } from './adaptors/WheelAdaptor'
import type {
  WheelAdaptorProps,
  WheelAdaptorType,
  WheelAdaptorDiscreteEvent,
  WheelAdaptorContinuousEvent,
} from './adaptors/WheelAdaptor'

import type { BaseControls, ExitPOIsEvent, UpdatePOIsEvent } from './controlschemes/BaseControls'
import { FreeMovementControls } from './controlschemes/FreeMovementControls'
import type { FreeMovementControlsProps } from './controlschemes/FreeMovementControls'
import { ScrollControls, Easings } from './controlschemes/ScrollControls'
import type { ScrollControlsProps, ScrollAction, EasingFunction, EasingSegment } from './controlschemes/ScrollControls'
import { StoryPointsControls } from './controlschemes/StoryPointsControls'
import type {
  StoryPointsControlsProps,
  StoryPointMarker,
  ModelStoryPoint,
  StoryPointChangeEvent,
} from './controlschemes/StoryPointsControls'
import { PathPointsControls } from './controlschemes/PathPointsControls'
import type { PathPointsControlsProps, PathPointMarker } from './controlschemes/PathPointsControls'
import { ThreeDOFControls } from './controlschemes/ThreeDOFControls'
import type { ThreeDOFControlsProps } from './controlschemes/ThreeDOFControls'
import { ScrollStoryControls } from './controlschemes/ScrollStoryControls'
import type {
  ScrollStoryControlsProps,
  ScrollStorySection,
  SectionActiveEvent,
  SectionInactiveEvent,
  ScrollStoryEventMap,
} from './controlschemes/ScrollStoryControls'

import { CameraHelper } from './camerahelper'

import { createScrollStory } from './ScrollStoryBuilder'
import type { ScrollStoryResult } from './ScrollStoryBuilder'
import type { StoryConfig, StoryConfigScroll, StoryConfigTransitions, StoryConfigSection } from './types/StoryConfig'

export {
  Damper,
  CameraRig,
  CameraAction,
  RigComponent,
  Axis,
  BaseAdaptor,
  KeyboardAdaptor,
  PointerAdaptor,
  ScrollAdaptor,
  SwipeAdaptor,
  WheelAdaptor,
  FreeMovementControls,
  ScrollControls,
  ScrollStoryControls,
  StoryPointsControls,
  PathPointsControls,
  ThreeDOFControls,
  CameraHelper,
  createScrollStory,
  Easings,
}

export type {
  DamperValues,
  DamperProps,
  ActionAxes,
  TranslateGuide,
  CameraMoveStartEvent,
  CameraMoveUpdateEvent,
  CameraMoveEndEvent,
  DiscreteEvent,
  ContinuousEvent,
  IntertiaCompleteEvent,
  KeyboardAdaptorProps,
  KeyboardAdaptorType,
  KeyboardAdaptorDiscreteEvent,
  KeyboardAdaptorContinuousEvent,
  KeyMapping,
  PointerAdaptorProps,
  PointerAdaptorEvent,
  ScrollAdaptorProps,
  ScrollAdaptorEvent,
  SwipeAdaptorProps,
  SwipeAdaptorEvent,
  WheelAdaptorProps,
  WheelAdaptorType,
  WheelAdaptorDiscreteEvent,
  WheelAdaptorContinuousEvent,
  BaseControls,
  ExitPOIsEvent,
  UpdatePOIsEvent,
  FreeMovementControlsProps,
  ScrollControlsProps,
  ScrollAction,
  EasingFunction,
  EasingSegment,
  StoryPointsControlsProps,
  StoryPointMarker,
  ModelStoryPoint,
  StoryPointChangeEvent,
  PathPointsControlsProps,
  PathPointMarker,
  ThreeDOFControlsProps,
  ScrollStoryControlsProps,
  ScrollStorySection,
  SectionActiveEvent,
  SectionInactiveEvent,
  ScrollStoryEventMap,
  ScrollStoryResult,
  StoryConfig,
  StoryConfigScroll,
  StoryConfigTransitions,
  StoryConfigSection,
}

export { AnnotationEditor } from './annotations'
export { parseAnnotations, serializeAnnotations } from './annotations/settings'
export type { AnnotationView, AnnotationPoint, AnnotationEditorOptions } from './annotations/settings'
