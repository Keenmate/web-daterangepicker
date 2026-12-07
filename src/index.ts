// Import styles (produces the shipped dist/style.css via Vite)
import './css/main.css';

import { registerComponent } from '@keenmate/web-components-core';
import { WebDaterangepickerElement } from './web-component';
import { logging } from './logger';

// Export the web component
export { WebDaterangepickerElement } from './web-component';

// The engine behind the element (`./date-picker`) is INTERNAL — it only draws the same
// UI without the custom element, so the element is the API (rulebook C-CA-37).

// The built-in English UI labels (the defaults `labels` overrides key by key).
export { DEFAULT_LABELS } from './date-picker-locales';

// Device / viewport detection — re-exported from the core so consumers get the
// same "what device am I on" signal the component itself reacts to
// (environmentChanged / the presentation ladder), from ONE import surface and
// ONE dependency. For per-device configuration prefer the core responsive rules
// (`el.responsive = { device: { mobile: { actionButtons: [...] } } }`, page-wide or per tag via
// `window.components`, typed by DateRangePickerResponsiveMap / ...Callback).
export {
    getEnvironment,
    observeEnvironment,
    observeViewport,
    classifyDevice,
    TABLET_MIN_SHORT_SIDE,
} from '@keenmate/web-components-core';
export type {
    EnvironmentSnapshot,
    DeviceClass,
    Orientation,
    PointerAccuracy,
    OS,
    BreakpointMap,
} from '@keenmate/web-components-core';
// Shared loader (renderLoadingCallback / window.components.renderLoadingCallback)
export type { LoaderRenderContext, RenderLoadingCallback } from '@keenmate/web-components-core';
// Icon hook (renderIconCallback / window.components.renderIconCallback)
export type { IconRenderContext, RenderIconCallback } from '@keenmate/web-components-core';
// Label translator (translateCallback / window.components.locale.translateCallback)
export type { LabelTranslateContext, TranslateCallback } from '@keenmate/web-components-core/locale';
// Message variant of showMessage (core createMessage, SPEC §12.36)
export type { MessageVariant } from '@keenmate/web-components-core/positioning';
// Responsive rules context (the map / callback aliases are typed below)
export type { ResponsiveContext } from '@keenmate/web-components-core';

// Export types
export type {
    DateRange, FormatOptions, MonthDisplay,
    // Element config + responsive rules (core SPEC §6.7)
    DateRangePickerConfig, DateRangePickerResponsiveMap, DateRangePickerResponsiveCallback, Presentation,
    // Shared callback/event context vocabulary
    PickerContext, PickerRenderContext, DateRangePickerController, ShowMessageOptions, PresentationContext,
    DayContext, MonthHeaderContext, UnifiedHeaderContext, SummaryContext, SummaryLabelContext, SelectionCountContext,
    BeforeSelectContext, BeforeSelectResult, MonthChangeContext, BeforeMonthChangeResult, MonthDataResult,
    BeforeScrollContext, BeforeScrollResult, DateRangePickerScrollSource, DateRangePickerScrollOptions,
    // Action buttons (core ActionItem)
    DateRangePickerAction, DateRangePickerActionItem, DateRangePickerActionEventDetail,
    // Event details
    ChangeEventDetail, MonthChangeEventDetail, ReadyEventDetail, OpenEventDetail, CloseEventDetail, ValueFormatErrorEventDetail,
    LoaderTarget, LockAspect,
    // Supporting types
    DayMetadata, DecoratedDate, DateRangePickerLabels, DateRangePickerIconName, DateRangePickerIcons
} from './types';

// Form-value serialization types (for typing getValueFormatCallback / value-format)
export type { FormValueFormat, FormValueItem, FormValueSelection } from './form-value';

// Export logging utilities for runtime control
export {
    enableLogging,
    disableLogging,
    setLogLevel,
    setCategoryLevel,
    getCategories,
    LOGGING_CATEGORIES,
    drpLogger,
    renderingLogger,
    interactionLogger,
    selectionLogger,
    navigationLogger,
    uiLogger,
    validationLogger,
    dragLogger,
} from './logger';

// Type declarations for build-time constants (Vite define)
declare const __VERSION__: string;
declare const __PACKAGE_NAME__: string;
declare const __AUTHOR__: string;
declare const __LICENSE__: string;
declare const __REPOSITORY__: string;
declare const __HOMEPAGE__: string;

// The whole hand-rolled `window.components['web-daterangepicker'] = { … }` block —
// version/config/logging/register/getInstances — collapses to one core call.
// registerComponent defines the element, publishes build metadata + the flattened
// logging controls, and wires getInstances() to the live-instance registry that
// BlissElement maintains automatically (add on connect / remove on disconnect).
//
//   window.components['web-daterangepicker'].getInstances()
//   window.components['web-daterangepicker'].logging.enableLogging()
registerComponent('web-daterangepicker', WebDaterangepickerElement, {
    config: {
        name: typeof __PACKAGE_NAME__ !== 'undefined' ? __PACKAGE_NAME__ : '@keenmate/web-daterangepicker',
        version: typeof __VERSION__ !== 'undefined' ? __VERSION__ : '0.0.0',
        author: typeof __AUTHOR__ !== 'undefined' ? __AUTHOR__ : 'Keenmate',
        license: typeof __LICENSE__ !== 'undefined' ? __LICENSE__ : 'MIT',
        repository: typeof __REPOSITORY__ !== 'undefined' ? __REPOSITORY__ : '',
        homepage: typeof __HOMEPAGE__ !== 'undefined' ? __HOMEPAGE__ : '',
    },
    logging,
});

declare global {
    interface HTMLElementTagNameMap {
        'web-daterangepicker': WebDaterangepickerElement;
    }
}
