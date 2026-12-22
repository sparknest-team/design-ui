# Maple Component CSS Variable Catalog

Generated from compiled component token declarations for internal contract verification. Do not edit tables by hand: run `node bin/token-catalog.mjs --write` (or `--patch`) in design-ui; `--check` detects drift. Public user-facing component variables are embedded in each component documentation page via `bin/component-css-docs.mjs`.

Use this alongside Design Tokens and CSS Variables: this catalog lists exact names, declaration values and consumption evidence, not a claim that all components passed visual acceptance. Values are declarations, not computed pixels; multiple values retain their selector conditions. Runtime theme objects and inline props can override them. Foundation/system roles are explained in the design guide, not duplicated as component APIs here.

Only public component variables are published in this reference; internal implementation variables (`--*-internal-*` and private `_components/*` tokens) are omitted and must not be overridden by themes or applications. Public variables may be overridden on the rendered component root or the real popup ancestor. Size/variant/status/loading/disabled govern when a token is used; declaration does not imply every state consumes it. CSS property lists describe transitive compiled reachability, not selector visibility or precedence.

## action-sheet

Source: `src/action-sheet/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-action-sheet-action-item-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-action-sheet-action-item-disabled-color` | Public | `var(--mp-color-text-disabled)` | Local CSS<br>`color` |
| `--mp-action-sheet-action-item-height` | Public | `48px` | Local CSS<br>`height`, `max-height` |
| `--mp-action-sheet-action-item-padding` | Public | `0 18px` | Local CSS<br>`padding` |
| `--mp-action-sheet-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-action-sheet-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background` |
| `--mp-action-sheet-border-color` | Public | `var(--mp-sys-popup-border-color)` | Local CSS<br>`border-top` |
| `--mp-action-sheet-border-radius` | Public | `var(--mp-sys-radius-lg)` | Local CSS<br>`border-radius` |
| `--mp-action-sheet-border-top` | Public | `none` | Needs review; do not depend on it |
| `--mp-action-sheet-border-width` | Public | `var(--mp-sys-popup-border-width)` | Local CSS<br>`border-top` |
| `--mp-action-sheet-box-shadow` | Public | `var(--mp-sys-shadow-lg)` | Local CSS<br>`box-shadow` |
| `--mp-action-sheet-icon-margin` | Public | `0 20px 0 0` | Local CSS<br>`margin` |
| `--mp-action-sheet-icon-size` | Public | `24px` | Local CSS<br>`font-size`, `height`, `width` |
| `--mp-action-sheet-title-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-action-sheet-title-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-action-sheet-title-padding` | Public | `10px 16px` | Local CSS<br>`padding` |

</div>

## alert

Source: `src/alert/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-alert-action-margin-left` | Public | `var(--mp-sys-space-5)` | Local CSS<br>`margin-inline-start` |
| `--mp-alert-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-alert-border-width` | Public | `var(--mp-sys-border-width)` | Local CSS<br>`border` |
| `--mp-alert-box-shadow` | Public | `none` | Local CSS<br>`box-shadow` |
| `--mp-alert-close-duration` | Public | `var(--mp-sys-motion-duration-slow)` | Local CSS<br>`transition` |
| `--mp-alert-close-margin-left` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`margin-inline-start` |
| `--mp-alert-default-danger-background-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background-color` |
| `--mp-alert-default-default-background-color` | Public | `var(--mp-sys-color-status-default)` | Local CSS<br>`background-color` |
| `--mp-alert-default-default-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-alert-default-info-background-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background-color` |
| `--mp-alert-default-solid-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-alert-default-success-background-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background-color` |
| `--mp-alert-default-warning-background-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background-color` |
| `--mp-alert-font-size-content` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-alert-font-size-title` | Public | `var(--mp-sys-font-size-lg)` | Local CSS<br>`font-size`, `min-height` |
| `--mp-alert-font-weight-title` | Public | `var(--mp-sys-font-weight-medium)` | Local CSS<br>`font-weight` |
| `--mp-alert-icon-margin-right` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`margin-inline-end` |
| `--mp-alert-icon-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-alert-line-height` | Public | `1.5715` | Local CSS<br>`line-height` |
| `--mp-alert-line-height-title` | Public | `1.5` | Local CSS<br>`line-height`, `min-height` |
| `--mp-alert-outline-danger-border` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`border-color` |
| `--mp-alert-outline-danger-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-outline-danger-icon` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`color` |
| `--mp-alert-outline-danger-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-outline-default-border` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-color` |
| `--mp-alert-outline-default-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-outline-default-icon` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-outline-default-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-outline-info-border` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`border-color` |
| `--mp-alert-outline-info-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-outline-info-icon` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`color` |
| `--mp-alert-outline-info-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-outline-success-border` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`border-color` |
| `--mp-alert-outline-success-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-outline-success-icon` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`color` |
| `--mp-alert-outline-success-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-outline-warning-border` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`border-color` |
| `--mp-alert-outline-warning-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-outline-warning-icon` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`color` |
| `--mp-alert-outline-warning-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-padding-horizontal` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`padding` |
| `--mp-alert-padding-horizontal-with-title` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`padding` |
| `--mp-alert-padding-vertical` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-alert-padding-vertical-with-title` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`padding` |
| `--mp-alert-standard-danger-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-danger) var(--mp-sys-recipe-standard-bg-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color` |
| `--mp-alert-standard-danger-border` | Public | `color-mix(in srgb, var(--mp-sys-color-status-danger) var(--mp-sys-recipe-standard-border-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`border-color` |
| `--mp-alert-standard-danger-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-standard-danger-icon` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`color` |
| `--mp-alert-standard-danger-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-standard-default-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-primary) 5%, var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color` |
| `--mp-alert-standard-default-border` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-color` |
| `--mp-alert-standard-default-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-standard-default-icon` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-standard-default-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-standard-info-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-info) var(--mp-sys-recipe-standard-bg-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color` |
| `--mp-alert-standard-info-border` | Public | `color-mix(in srgb, var(--mp-sys-color-status-info) var(--mp-sys-recipe-standard-border-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`border-color` |
| `--mp-alert-standard-info-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-standard-info-icon` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`color` |
| `--mp-alert-standard-info-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-standard-success-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-success) var(--mp-sys-recipe-standard-bg-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color` |
| `--mp-alert-standard-success-border` | Public | `color-mix(in srgb, var(--mp-sys-color-status-success) var(--mp-sys-recipe-standard-border-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`border-color` |
| `--mp-alert-standard-success-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-standard-success-icon` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`color` |
| `--mp-alert-standard-success-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-standard-warning-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-warning) var(--mp-sys-recipe-standard-bg-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color` |
| `--mp-alert-standard-warning-border` | Public | `color-mix(in srgb, var(--mp-sys-color-status-warning) var(--mp-sys-recipe-standard-border-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`border-color` |
| `--mp-alert-standard-warning-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-standard-warning-icon` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`color` |
| `--mp-alert-standard-warning-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-title-margin-bottom` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`margin-top` |
| `--mp-alert-tonal-danger-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-danger) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-alert-tonal-danger-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-danger-icon` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`color` |
| `--mp-alert-tonal-danger-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-default-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-primary) var(--mp-sys-recipe-tonal-neutral-default), transparent)` | Local CSS<br>`background-color` |
| `--mp-alert-tonal-default-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-default-icon` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-default-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-info-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-info) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-alert-tonal-info-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-info-icon` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`color` |
| `--mp-alert-tonal-info-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-success-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-success) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-alert-tonal-success-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-success-icon` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`color` |
| `--mp-alert-tonal-success-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-warning-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-warning) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-alert-tonal-warning-content` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-alert-tonal-warning-icon` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`color` |
| `--mp-alert-tonal-warning-title` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |

</div>

## auto-complete

Source: `src/auto-complete/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-auto-complete-option-background-color-default` | Public | `var(--mp-select-popup-option-background-color)` | Local CSS<br>`background-color` |
| `--mp-auto-complete-option-background-color-disabled` | Public | `var(--mp-select-popup-option-background-color-disabled)` | Local CSS<br>`background-color` |
| `--mp-auto-complete-option-background-color-hover` | Public | `var(--mp-select-popup-option-background-color-hover)` | Local CSS<br>`background-color` |
| `--mp-auto-complete-option-background-color-selected` | Public | `var(--mp-select-popup-option-background-color-selected)` | Local CSS<br>`background-color` |
| `--mp-auto-complete-option-font-weight-selected` | Public | `var(--mp-select-popup-option-font-weight-selected)` | Local CSS<br>`font-weight` |
| `--mp-auto-complete-option-height` | Public | `var(--mp-select-popup-option-height)` | Local CSS<br>`line-height` |
| `--mp-auto-complete-option-padding-horizontal` | Public | `var(--mp-select-popup-option-padding-horizontal)` | Local CSS<br>`padding-inline` |
| `--mp-auto-complete-option-text-color-default` | Public | `var(--mp-select-popup-option-text-color)` | Local CSS<br>`color` |
| `--mp-auto-complete-option-text-color-disabled` | Public | `var(--mp-select-popup-option-text-color-disabled)` | Local CSS<br>`color` |
| `--mp-auto-complete-option-text-color-hover` | Public | `var(--mp-select-popup-option-text-color-hover)` | Local CSS<br>`color` |
| `--mp-auto-complete-option-text-color-selected` | Public | `var(--mp-select-popup-option-text-color-selected)` | Local CSS<br>`color` |
| `--mp-auto-complete-popup-background-color` | Public | `var(--mp-select-popup-background-color)` | Local CSS<br>`background-color` |
| `--mp-auto-complete-popup-border-color` | Public | `var(--mp-select-popup-border-color)` | Local CSS<br>`border` |
| `--mp-auto-complete-popup-border-radius` | Public | `var(--mp-select-popup-border-radius)` | Local CSS<br>`border-radius` |
| `--mp-auto-complete-popup-box-shadow` | Public | `var(--mp-select-popup-box-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-auto-complete-popup-font-size` | Public | `var(--mp-select-popup-font-size)` | Local CSS<br>`font-size` |
| `--mp-auto-complete-popup-max-height` | Public | `var(--mp-select-popup-max-height)` | Local CSS<br>`max-height` |
| `--mp-auto-complete-popup-padding-vertical` | Public | `var(--mp-select-popup-padding-vertical)` | Local CSS<br>`padding-block` |

</div>

## avatar

Source: `src/avatar/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-avatar-background-color` | Public | `var(--mp-color-fill-4)` | Local CSS<br>`background-color` |
| `--mp-avatar-border-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`border` |
| `--mp-avatar-border-width` | Public | `2px` | Local CSS<br>`border` |
| `--mp-avatar-circle-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-avatar-font-size-max-count` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-avatar-font-size-text` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-avatar-font-weight-text` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-avatar-group-item-border` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`border` |
| `--mp-avatar-group-item-border-width` | Public | `2px` | Local CSS<br>`border` |
| `--mp-avatar-group-offset` | Public | `-10px` | Local CSS<br>`margin-block-start`, `margin-inline-start` |
| `--mp-avatar-group-popover-item-spacing` | Public | `8px` | Local CSS<br>`gap` |
| `--mp-avatar-hover-transform` | Public | `scale(1.1)` | Local CSS<br>`transform` |
| `--mp-avatar-max-count-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-avatar-motion-duration` | Public | `0.2s` | Local CSS<br>`transition` |
| `--mp-avatar-size-default` | Public | `40px` | Local CSS<br>`height`, `width` |
| `--mp-avatar-size-trigger-button` | Public | `20px` | Local CSS<br>`height`, `width` |
| `--mp-avatar-size-trigger-icon` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-avatar-spacing-trigger-button-bottom` | Public | `4px` | Local CSS<br>`bottom` |
| `--mp-avatar-spacing-trigger-button-right` | Public | `4px` | Local CSS<br>`inset-inline-end` |
| `--mp-avatar-square-border-radius` | Public | `4px` | Local CSS<br>`border-radius` |
| `--mp-avatar-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-avatar-text-padding-inline` | Public | `4px` | Local CSS<br>`padding-inline` |
| `--mp-avatar-trigger-button-background-color` | Public | `var(--mp-color-fill-2)` | Local CSS<br>`background-color` |
| `--mp-avatar-trigger-button-background-color-hover` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`background-color` |
| `--mp-avatar-trigger-button-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-avatar-trigger-icon-button` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-avatar-trigger-overlay-background-color` | Public | `color-mix(in srgb, var(--mp-color-black) 60%, transparent)` | Local CSS<br>`background-color` |
| `--mp-avatar-trigger-overlay-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-avatar-trigger-overlay-icon` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-avatar-z-index-overlay` | Public | `0` | Local CSS<br>`z-index` |
| `--mp-avatar-z-index-overlay-hover` | Public | `2` | Local CSS<br>`z-index` |
| `--mp-avatar-z-index-trigger` | Public | `1` | Local CSS<br>`z-index` |

</div>

## back-top

Source: `src/back-top/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-back-top-background-color` | Public | `var(--mp-sys-color-surface-raised)` | Local CSS<br>`background` |
| `--mp-back-top-bottom` | Public | `40px` | Local CSS<br>`bottom` |
| `--mp-back-top-button-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-back-top-button-size` | Public | `var(--mp-sys-control-touch-target)` | Local CSS<br>`height`, `width` |
| `--mp-back-top-focus-color` | Public | `var(--mp-sys-color-action-primary)` | Needs review; do not depend on it |
| `--mp-back-top-focus-offset` | Public | `2px` | Needs review; do not depend on it |
| `--mp-back-top-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-back-top-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-back-top-hover-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background` |
| `--mp-back-top-icon-size` | Public | `20px` | Local CSS<br>`height`, `width` |
| `--mp-back-top-right` | Public | `40px` | Local CSS<br>`right` |
| `--mp-back-top-text-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-back-top-z-index` | Public | `var(--mp-z-index-local-sticky)` | Local CSS<br>`z-index` |

</div>

## badge

Source: `src/badge/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-badge-background-color` | Public | `var(--mp-danger-7)` | Local CSS<br>`background-color` |
| `--mp-badge-border-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background-color`, `box-shadow` |
| `--mp-badge-description-size-lg-font-size` | Public | `var(--mp-sys-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-badge-description-size-md-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-badge-description-size-sm-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-badge-description-size-xl-font-size` | Public | `var(--mp-sys-font-size-xl)` | Local CSS<br>`font-size` |
| `--mp-badge-description-size-xs-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-badge-description-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-badge-font-weight` | Public | `var(--mp-sys-font-weight-medium)` | Local CSS<br>`font-weight` |
| `--mp-badge-offset` | Public | `2px` | Local CSS<br>`bottom`, `left`, `right`, `top` |
| `--mp-badge-ring-width` | Public | `2px` | Local CSS<br>`box-shadow`, `line-height` |
| `--mp-badge-size-lg-border-radius` | Public | `28px` | Local CSS<br>`border-radius` |
| `--mp-badge-size-lg-dot-height` | Public | `7px` | Local CSS<br>`height` |
| `--mp-badge-size-lg-dot-width` | Public | `7px` | Local CSS<br>`width` |
| `--mp-badge-size-lg-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-badge-size-lg-height` | Public | `28px` | Local CSS<br>`line-height`, `min-width` |
| `--mp-badge-size-lg-padding` | Public | `0 var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-badge-size-lg-scale` | Public | `1` | Local CSS<br>`transform` |
| `--mp-badge-size-lg-space` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`margin-inline` |
| `--mp-badge-size-md-border-radius` | Public | `24px` | Local CSS<br>`border-radius` |
| `--mp-badge-size-md-dot-height` | Public | `6px` | Local CSS<br>`height` |
| `--mp-badge-size-md-dot-width` | Public | `6px` | Local CSS<br>`width` |
| `--mp-badge-size-md-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-badge-size-md-height` | Public | `24px` | Local CSS<br>`line-height`, `min-width` |
| `--mp-badge-size-md-padding` | Public | `0 var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-badge-size-md-scale` | Public | `1` | Local CSS<br>`transform` |
| `--mp-badge-size-md-space` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`margin-inline` |
| `--mp-badge-size-sm-border-radius` | Public | `20px` | Local CSS<br>`border-radius` |
| `--mp-badge-size-sm-dot-height` | Public | `5px` | Local CSS<br>`height` |
| `--mp-badge-size-sm-dot-width` | Public | `5px` | Local CSS<br>`width` |
| `--mp-badge-size-sm-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-badge-size-sm-height` | Public | `20px` | Local CSS<br>`line-height`, `min-width` |
| `--mp-badge-size-sm-padding` | Public | `0 var(--mp-sys-space-3)` | Local CSS<br>`padding` |
| `--mp-badge-size-sm-scale` | Public | `0.8333` | Local CSS<br>`transform` |
| `--mp-badge-size-sm-space` | Public | `var(--mp-sys-space-1)` | Local CSS<br>`margin-inline` |
| `--mp-badge-size-xl-border-radius` | Public | `32px` | Local CSS<br>`border-radius` |
| `--mp-badge-size-xl-dot-height` | Public | `8px` | Local CSS<br>`height` |
| `--mp-badge-size-xl-dot-width` | Public | `8px` | Local CSS<br>`width` |
| `--mp-badge-size-xl-font-size` | Public | `var(--mp-sys-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-badge-size-xl-height` | Public | `32px` | Local CSS<br>`line-height`, `min-width` |
| `--mp-badge-size-xl-padding` | Public | `0 10px` | Local CSS<br>`padding` |
| `--mp-badge-size-xl-scale` | Public | `1` | Local CSS<br>`transform` |
| `--mp-badge-size-xl-space` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`margin-inline` |
| `--mp-badge-size-xs-border-radius` | Public | `20px` | Local CSS<br>`border-radius` |
| `--mp-badge-size-xs-dot-height` | Public | `4px` | Local CSS<br>`height` |
| `--mp-badge-size-xs-dot-width` | Public | `4px` | Local CSS<br>`width` |
| `--mp-badge-size-xs-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-badge-size-xs-height` | Public | `20px` | Local CSS<br>`line-height`, `min-width` |
| `--mp-badge-size-xs-padding` | Public | `0 var(--mp-sys-space-3)` | Local CSS<br>`padding` |
| `--mp-badge-size-xs-scale` | Public | `0.6667` | Local CSS<br>`transform` |
| `--mp-badge-size-xs-space` | Public | `0px` | Local CSS<br>`margin-inline` |
| `--mp-badge-status-danger-background-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background-color` |
| `--mp-badge-status-danger-text-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`color` |
| `--mp-badge-status-default-background-color` | Public | `var(--mp-sys-color-status-default)` | Local CSS<br>`background-color` |
| `--mp-badge-status-default-text-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-badge-status-info-background-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background-color` |
| `--mp-badge-status-info-text-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`color` |
| `--mp-badge-status-primary-background-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-badge-status-primary-text-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-badge-status-secondary-background-color` | Public | `var(--mp-sys-color-status-secondary)` | Local CSS<br>`background-color` |
| `--mp-badge-status-secondary-text-color` | Public | `var(--mp-sys-color-content-on-secondary)` | Local CSS<br>`color` |
| `--mp-badge-status-success-background-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background-color` |
| `--mp-badge-status-success-text-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`color` |
| `--mp-badge-status-tertiary-background-color` | Public | `var(--mp-sys-color-status-tertiary)` | Local CSS<br>`background-color` |
| `--mp-badge-status-tertiary-text-color` | Public | `var(--mp-sys-color-content-on-tertiary)` | Local CSS<br>`color` |
| `--mp-badge-status-warning-background-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background-color` |
| `--mp-badge-status-warning-text-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`color` |
| `--mp-badge-text-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-badge-variant-outline-background-color` | Public | `transparent` | Local CSS<br>`background-color` |
| `--mp-badge-variant-outline-status-danger-text-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-outline-status-default-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-outline-status-info-text-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-outline-status-primary-text-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-outline-status-secondary-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-outline-status-success-text-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-outline-status-tertiary-text-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-outline-status-warning-text-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-outline-text-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`border`, `color` |
| `--mp-badge-variant-tonal-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-danger) 12%, transparent)`<br>`color-mix(in srgb, var(--mp-sys-color-content-danger) 18%, transparent)` (`:root[maple-theme='dark']`) | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-danger-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-danger) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-danger-text-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-badge-variant-tonal-status-default-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-primary) 8%, transparent)`<br>`color-mix(in srgb, var(--mp-sys-color-content-on-dark) 12%, transparent)` (`:root[maple-theme='dark']`) | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-default-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-badge-variant-tonal-status-info-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-info) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-info-text-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-badge-variant-tonal-status-primary-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-brand) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-primary-text-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-badge-variant-tonal-status-secondary-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-secondary) var(--mp-sys-recipe-tonal-neutral-secondary), transparent)` | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-secondary-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-badge-variant-tonal-status-success-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-success) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-success-text-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-badge-variant-tonal-status-tertiary-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-tertiary) var(--mp-sys-recipe-tonal-neutral-tertiary), transparent)` | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-tertiary-text-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`color` |
| `--mp-badge-variant-tonal-status-warning-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-warning) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-badge-variant-tonal-status-warning-text-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |
| `--mp-badge-variant-tonal-text-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |

</div>

## breadcrumb

Source: `src/breadcrumb/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-breadcrumb-background-color` | Public | `transparent` | Local CSS<br>`background-color` |
| `--mp-breadcrumb-background-color-hover` | Public | `var(--mp-color-fill-2)` | Local CSS<br>`background-color` |
| `--mp-breadcrumb-dropdown-icon` | Public | `var(--mp-breadcrumb-item-inactive-color)` | Local CSS<br>`color` |
| `--mp-breadcrumb-font-weight-active` | Public | `400` | Local CSS<br>`font-weight` |
| `--mp-breadcrumb-icon-color` | Public | `var(--mp-breadcrumb-item-inactive-color)` | Local CSS<br>`color` |
| `--mp-breadcrumb-item-active-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-breadcrumb-item-inactive-color` | Public | `var(--mp-color-text-2)` | Local CSS<br>`color` |
| `--mp-breadcrumb-item-separator-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-breadcrumb-item-separator-margin` | Public | `0 var(--mp-breadcrumb-margin-separator-horizontal)` | Local CSS<br>`margin` |
| `--mp-breadcrumb-link-text-color` | Public | `var(--mp-breadcrumb-item-active-color)` | Local CSS<br>`color` |
| `--mp-breadcrumb-link-text-color-hover` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-breadcrumb-margin-dropdown-icon-left` | Public | `4px` | Local CSS<br>`margin-inline-start` |
| `--mp-breadcrumb-margin-separator-horizontal` | Public | `4px` | Local CSS<br>`margin` |
| `--mp-breadcrumb-padding-text-horizontal` | Public | `8px` | Local CSS<br>`margin`, `margin-inline-end`, `padding` |
| `--mp-breadcrumb-separator-color` | Public | `var(--mp-breadcrumb-item-inactive-color)` | Local CSS<br>`color` |
| `--mp-breadcrumb-separator-font-size` | Public | `var(--mp-breadcrumb-item-separator-font-size)` | Local CSS<br>`font-size` |
| `--mp-breadcrumb-separator-margin` | Public | `var(--mp-breadcrumb-item-separator-margin)` | Local CSS<br>`margin` |
| `--mp-breadcrumb-size-dropdown-icon` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-breadcrumb-size-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-breadcrumb-size-text-height` | Public | `24px` | Local CSS<br>`line-height` |
| `--mp-breadcrumb-text-border-radius-hover` | Public | `var(--mp-sys-radius-sm)` | Local CSS<br>`border-radius` |
| `--mp-breadcrumb-text-color` | Public | `var(--mp-breadcrumb-item-inactive-color)` | Local CSS<br>`color` |
| `--mp-breadcrumb-text-color-active` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-breadcrumb-touch-target-size` | Public | `44px` | Local CSS<br>`min-height`, `min-width` |

</div>

## button

Source: `src/button/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-button-border-radius` | Public | `var(--mp-sys-control-radius)` | Local CSS<br>`border-bottom-left-radius`, `border-bottom-right-radius`, `border-radius`, `border-top-left-radius`, `border-top-right-radius` |
| `--mp-button-border-width` | Public | `var(--mp-sys-control-border-width)` | Local CSS<br>`border-left`, `border-right`, `border-top`, `border-width`, `margin-left`, `margin-right`, `margin-top` |
| `--mp-button-box-shadow` | Public | `none` | Local CSS<br>`box-shadow` |
| `--mp-button-content-gap` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`gap` |
| `--mp-button-danger-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-danger-disabled-color` | Public | `color-mix(in srgb, var(--mp-button-danger-color) 42%, var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-danger-foreground-color` | Public | `var(--mp-button-danger-color)` | Local CSS<br>`background-color`, `color` |
| `--mp-button-danger-standard-text-color` | Public | `var(--mp-button-danger-foreground-color)` | Local CSS<br>`color` |
| `--mp-button-danger-tonal-color` | Public | `color-mix(in srgb, var(--mp-button-danger-foreground-color) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-button-default-color` | Public | `var(--mp-sys-color-status-default)` | Local CSS<br>`background-color` |
| `--mp-button-default-foreground-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`background-color`, `color` |
| `--mp-button-default-standard-text-color` | Public | `var(--mp-button-default-foreground-color)` | Local CSS<br>`color` |
| `--mp-button-default-state-layer-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`background-color` |
| `--mp-button-default-text-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-button-default-tonal-color` | Public | `color-mix(in srgb, var(--mp-button-default-foreground-color) var(--mp-sys-recipe-tonal-neutral-default), transparent)` | Local CSS<br>`background-color` |
| `--mp-button-disabled-color` | Public | `var(--mp-color-fill-2)` | Local CSS<br>`background-color` |
| `--mp-button-disabled-solid-text-color` | Public | `var(--mp-sys-color-content-on-dark)`<br>`rgba(255, 255, 255, 0.3)` (`:root[maple-theme='dark']`) | Local CSS<br>`color` |
| `--mp-button-disabled-text-color` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-button-focus-color` | Public | `var(--mp-sys-color-accent)` | Local CSS<br>`outline` |
| `--mp-button-focus-ring-color` | Public | `var(--mp-sys-focus-ring-color)` | Needs review; do not depend on it |
| `--mp-button-focus-ring-offset` | Public | `var(--mp-sys-focus-ring-offset)` | Local CSS<br>`outline-offset` |
| `--mp-button-focus-ring-width` | Public | `var(--mp-sys-focus-ring-width)` | Local CSS<br>`outline` |
| `--mp-button-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-info-disabled-color` | Public | `color-mix(in srgb, var(--mp-button-info-color) 42%, var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-info-foreground-color` | Public | `var(--mp-button-info-color)` | Local CSS<br>`background-color`, `color` |
| `--mp-button-info-standard-text-color` | Public | `var(--mp-button-info-foreground-color)` | Local CSS<br>`color` |
| `--mp-button-info-tonal-color` | Public | `color-mix(in srgb, var(--mp-button-info-foreground-color) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-button-lg-height` | Public | `var(--mp-sys-control-height-lg)` | Local CSS<br>`height`, `min-width`, `width` |
| `--mp-button-lg-padding` | Public | `0 var(--mp-sys-space-7)` | Local CSS<br>`padding` |
| `--mp-button-loading-duration` | Public | `1s` | Local CSS<br>`animation` |
| `--mp-button-loading-line-height` | Public | `3px` | Local CSS<br>`height` |
| `--mp-button-md-height` | Public | `var(--mp-sys-control-height-sm)` | Local CSS<br>`height`, `min-width`, `width` |
| `--mp-button-md-padding` | Public | `0 var(--mp-sys-space-6)` | Local CSS<br>`padding` |
| `--mp-button-outline-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-color` |
| `--mp-button-plain-state-opacity-active` | Public | `var(--mp-sys-state-plain-opacity-active)` | Local CSS<br>`opacity` |
| `--mp-button-plain-state-opacity-hover` | Public | `var(--mp-sys-state-plain-opacity-hover)` | Local CSS<br>`opacity` |
| `--mp-button-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-primary-disabled-color` | Public | `color-mix(in srgb, var(--mp-button-primary-color) 42%, var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-primary-foreground-color` | Public | `var(--mp-button-primary-color)` | Local CSS<br>`background-color`, `color` |
| `--mp-button-primary-standard-text-color` | Public | `var(--mp-button-primary-foreground-color)` | Local CSS<br>`color` |
| `--mp-button-primary-state-layer-color` | Public | `var(--mp-button-solid-state-layer-color)` | Local CSS<br>`background-color` |
| `--mp-button-primary-tonal-color` | Public | `color-mix(in srgb, var(--mp-button-primary-foreground-color) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-button-secondary-color` | Public | `var(--mp-sys-color-status-secondary)` | Local CSS<br>`background-color` |
| `--mp-button-secondary-foreground-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background-color`, `color` |
| `--mp-button-secondary-standard-text-color` | Public | `var(--mp-button-secondary-foreground-color)` | Local CSS<br>`color` |
| `--mp-button-secondary-tonal-color` | Public | `color-mix(in srgb, var(--mp-button-secondary-foreground-color) var(--mp-sys-recipe-tonal-neutral-secondary), transparent)` | Local CSS<br>`background-color` |
| `--mp-button-sm-height` | Public | `calc(var(--mp-sys-control-height-xs) - 4px)` | Local CSS<br>`height`, `min-width`, `width` |
| `--mp-button-sm-padding` | Public | `0 var(--mp-sys-space-5)` | Local CSS<br>`padding` |
| `--mp-button-solid-state-layer-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`background-color` |
| `--mp-button-solid-text-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-button-stacked-gap` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`gap`, `min-height`, `min-width` |
| `--mp-button-state-layer-color` | Public | `var(--mp-sys-color-surface-page)` | Local CSS<br>`background-color` |
| `--mp-button-state-opacity-active` | Public | `var(--mp-sys-state-opacity-active)` | Local CSS<br>`opacity` |
| `--mp-button-state-opacity-hover` | Public | `var(--mp-sys-state-opacity-hover)` | Local CSS<br>`opacity` |
| `--mp-button-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-success-disabled-color` | Public | `color-mix(in srgb, var(--mp-button-success-color) 42%, var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-success-foreground-color` | Public | `var(--mp-button-success-color)` | Local CSS<br>`background-color`, `color` |
| `--mp-button-success-standard-text-color` | Public | `var(--mp-button-success-foreground-color)` | Local CSS<br>`color` |
| `--mp-button-success-tonal-color` | Public | `color-mix(in srgb, var(--mp-button-success-foreground-color) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-button-tertiary-color` | Public | `var(--mp-sys-color-status-tertiary)` | Local CSS<br>`background-color` |
| `--mp-button-tertiary-foreground-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`background-color`, `color` |
| `--mp-button-tertiary-standard-text-color` | Public | `var(--mp-button-tertiary-foreground-color)` | Local CSS<br>`color` |
| `--mp-button-tertiary-state-layer-color` | Public | `var(--mp-sys-color-content-on-bright)`<br>`var(--mp-sys-color-content-on-dark)` (`:root[maple-theme='dark']`) | Local CSS<br>`background-color` |
| `--mp-button-tertiary-text-color` | Public | `var(--mp-sys-color-content-on-tertiary)` | Local CSS<br>`color` |
| `--mp-button-tertiary-tonal-color` | Public | `color-mix(in srgb, var(--mp-button-tertiary-foreground-color) var(--mp-sys-recipe-tonal-neutral-tertiary), transparent)` | Local CSS<br>`background-color` |
| `--mp-button-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-warning-disabled-color` | Public | `color-mix(in srgb, var(--mp-button-warning-color) 42%, var(--mp-sys-color-surface-default))` | Local CSS<br>`background-color`, `border-color`, `color` |
| `--mp-button-warning-foreground-color` | Public | `var(--mp-button-warning-color)` | Local CSS<br>`background-color`, `color` |
| `--mp-button-warning-standard-text-color` | Public | `var(--mp-button-warning-foreground-color)` | Local CSS<br>`color` |
| `--mp-button-warning-tonal-color` | Public | `color-mix(in srgb, var(--mp-button-warning-foreground-color) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-button-xl-height` | Public | `calc(var(--mp-sys-control-height-xl) + 4px)` | Local CSS<br>`height`, `min-width`, `width` |
| `--mp-button-xl-padding` | Public | `0 var(--mp-sys-space-8)` | Local CSS<br>`padding` |
| `--mp-button-xs-height` | Public | `calc(var(--mp-sys-control-height-xs) - 12px)` | Local CSS<br>`height`, `min-width`, `width` |
| `--mp-button-xs-padding` | Public | `0 var(--mp-sys-space-4)` | Local CSS<br>`padding` |

</div>

## card

Source: `src/card/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-card-animation-duration` | Public | `var(--mp-sys-motion-duration-slow)` | Local CSS<br>`transition` |
| `--mp-card-animation-easing` | Public | `var(--mp-sys-motion-easing-standard)` | Local CSS<br>`transition-timing-function` |
| `--mp-card-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background` |
| `--mp-card-border-color` | Public | `var(--mp-sys-surface-card-border-color)` | Local CSS<br>`border` |
| `--mp-card-border-radius` | Public | `var(--mp-sys-surface-card-radius)` | Local CSS<br>`border-radius` |
| `--mp-card-border-width` | Public | `var(--mp-sys-surface-card-border-width)` | Local CSS<br>`border` |
| `--mp-card-box-shadow` | Public | `var(--mp-sys-surface-card-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-card-close-button-background-color` | Public | `#212121` | Local CSS<br>`background-color` |
| `--mp-card-close-button-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-card-close-button-icon-size` | Public | `24px` | Local CSS<br>`font-size` |
| `--mp-card-close-button-size` | Public | `56px` | Local CSS<br>`height`, `width` |
| `--mp-card-close-button-text-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-card-content-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`color` |
| `--mp-card-content-font-size` | Public | `15px` | Local CSS<br>`font-size` |
| `--mp-card-content-margin` | Public | `16px 0 0 0` | Local CSS<br>`margin` |
| `--mp-card-content-padding` | Public | `0 16px` | Local CSS<br>`padding` |
| `--mp-card-content-row-margin` | Public | `16px 0 0 0` | Local CSS<br>`margin` |
| `--mp-card-description-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-card-description-font-size` | Public | `15px` | Local CSS<br>`font-size` |
| `--mp-card-description-margin` | Public | `6px 0 0 0` | Local CSS<br>`margin` |
| `--mp-card-description-padding` | Public | `0 16px` | Local CSS<br>`padding` |
| `--mp-card-filled-background-color` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background-color` |
| `--mp-card-floating-buttons-bottom` | Public | `16px` | Local CSS<br>`bottom` |
| `--mp-card-floating-buttons-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-card-floating-buttons-right` | Public | `16px` | Local CSS<br>`inset-inline-end` |
| `--mp-card-footer-bottom` | Public | `9px` | Local CSS<br>`bottom` |
| `--mp-card-footer-margin` | Public | `16px 0 0 0` | Local CSS<br>`margin` |
| `--mp-card-footer-padding` | Public | `0 16px` | Local CSS<br>`padding` |
| `--mp-card-footer-right` | Public | `13px` | Local CSS<br>`inset-inline-end`, `inset-inline-start` |
| `--mp-card-heading-size-step` | Public | `1px` | Local CSS<br>`font-size` |
| `--mp-card-hover-shadow` | Public | `var(--mp-sys-shadow-sm)` | Local CSS<br>`box-shadow` |
| `--mp-card-image-height` | Public | `200px` | Local CSS<br>`height` |
| `--mp-card-image-width` | Public | `100%` | Local CSS<br>`width` |
| `--mp-card-line-height` | Public | `22px` | Local CSS<br>`line-height` |
| `--mp-card-outline-color` | Public | `var(--mp-card-border-color)` | Local CSS<br>`border` |
| `--mp-card-padding` | Public | `0 0 15px 0` | Local CSS<br>`padding` |
| `--mp-card-row-height` | Public | `140px` | Local CSS<br>`min-height` |
| `--mp-card-row-image-width` | Public | `140px` | Local CSS<br>`width` |
| `--mp-card-row-line-height` | Public | `1.5` | Local CSS<br>`line-height` |
| `--mp-card-size-lg-section-margin` | Public | `20px 0 0` | Local CSS<br>`margin` |
| `--mp-card-size-lg-section-padding` | Public | `0 20px` | Local CSS<br>`padding` |
| `--mp-card-size-lg-title-font-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-card-size-sm-section-margin` | Public | `12px 0 0` | Local CSS<br>`margin` |
| `--mp-card-size-sm-section-padding` | Public | `0 12px` | Local CSS<br>`padding` |
| `--mp-card-size-sm-title-font-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-card-size-xl-section-margin` | Public | `24px 0 0` | Local CSS<br>`margin` |
| `--mp-card-size-xl-section-padding` | Public | `0 24px` | Local CSS<br>`padding` |
| `--mp-card-size-xl-title-font-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-card-size-xs-section-margin` | Public | `8px 0 0` | Local CSS<br>`margin` |
| `--mp-card-size-xs-section-padding` | Public | `0 8px` | Local CSS<br>`padding` |
| `--mp-card-size-xs-title-font-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-card-subtitle-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-card-subtitle-font-size` | Public | `15px` | Local CSS<br>`font-size` |
| `--mp-card-subtitle-margin` | Public | `10px 0 0 0` | Local CSS<br>`margin` |
| `--mp-card-subtitle-padding` | Public | `0 16px` | Local CSS<br>`padding` |
| `--mp-card-subtitle-row-margin` | Public | `-8px 0 0 0` | Local CSS<br>`margin` |
| `--mp-card-title-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-card-title-font-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-card-title-margin` | Public | `16px 0 0 0` | Local CSS<br>`margin` |
| `--mp-card-title-padding` | Public | `0 16px` | Local CSS<br>`padding` |
| `--mp-card-title-row-margin` | Public | `16px 0 12px` | Local CSS<br>`margin` |

</div>

## carousel

Source: `src/carousel/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-carousel-arrow-background-color` | Public | `rgb(0 0 0 / 35%)` | Local CSS<br>`background` |
| `--mp-carousel-arrow-background-color-hover` | Public | `rgb(0 0 0 / 55%)` | Local CSS<br>`background` |
| `--mp-carousel-arrow-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-carousel-arrow-disabled-opacity` | Public | `0.4` | Local CSS<br>`opacity` |
| `--mp-carousel-arrow-font-size` | Public | `var(--mp-sys-font-size-xl)` | Local CSS<br>`font-size` |
| `--mp-carousel-arrow-margin` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`bottom`, `left`, `right`, `top` |
| `--mp-carousel-arrow-size` | Public | `var(--mp-sys-control-height-md)` | Local CSS<br>`height`, `width` |
| `--mp-carousel-card-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-carousel-card-opacity` | Public | `0.6` | Local CSS<br>`opacity` |
| `--mp-carousel-card-scale` | Public | `0.85` | Local CSS<br>`transform` |
| `--mp-carousel-fade-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-carousel-focus-color` | Public | `var(--mp-sys-color-action-primary)` | Needs review; do not depend on it |
| `--mp-carousel-focus-offset` | Public | `2px` | Needs review; do not depend on it |
| `--mp-carousel-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-carousel-indicator-color-active` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`background` |
| `--mp-carousel-indicator-color-default` | Public | `rgb(255 255 255 / 35%)` | Local CSS<br>`background` |
| `--mp-carousel-indicator-dot-size` | Public | `8px` | Local CSS<br>`height`, `width` |
| `--mp-carousel-indicator-gap` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`gap` |
| `--mp-carousel-indicator-line-border-radius` | Public | `var(--mp-sys-radius-sm)` | Local CSS<br>`border-radius` |
| `--mp-carousel-indicator-line-height` | Public | `3px` | Local CSS<br>`height` |
| `--mp-carousel-indicator-line-width` | Public | `20px` | Local CSS<br>`width` |
| `--mp-carousel-indicator-outer-margin-bottom` | Public | `var(--mp-sys-space-8)` | Local CSS<br>`padding-bottom` |
| `--mp-carousel-indicator-position` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`bottom`, `left`, `right`, `top` |
| `--mp-carousel-navigation-z-index` | Public | `10` | Local CSS<br>`z-index` |
| `--mp-carousel-transition-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-carousel-transition-timing-function` | Public | `ease` | Local CSS<br>`transition` |

</div>

## cascader

Source: `src/cascader/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-cascader-checkbox-background-color-hover` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`background-color` |
| `--mp-cascader-font-item-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-cascader-item-background-color-active` | Public | `transparent` | Local CSS<br>`background`, `background-color` |
| `--mp-cascader-item-background-color-disabled` | Public | `transparent` | Local CSS<br>`background-color` |
| `--mp-cascader-item-background-color-disabled-active` | Public | `var(--mp-color-fill-2)` | Local CSS<br>`background-color` |
| `--mp-cascader-item-background-color-hover` | Public | `var(--mp-color-fill-2)` | Local CSS<br>`background`, `background-color` |
| `--mp-cascader-item-check-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-cascader-item-check-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`height`, `width` |
| `--mp-cascader-item-icon-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-cascader-item-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-cascader-item-text-color-active` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-cascader-item-text-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-cascader-item-text-color-disabled-active` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-cascader-item-text-color-hover` | Public | `var(--mp-cascader-item-text-color)` | Local CSS<br>`color` |
| `--mp-cascader-margin-checkbox-right` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`margin-inline-end` |
| `--mp-cascader-margin-item-icon-left` | Public | `var(--mp-sys-space-5)` | Local CSS<br>`margin-inline-start` |
| `--mp-cascader-option-min-width` | Public | `100px` | Local CSS<br>`min-width` |
| `--mp-cascader-padding-item-left` | Public | `var(--mp-sys-space-5)` | Local CSS<br>`padding-inline-end`, `padding-inline-start` |
| `--mp-cascader-padding-item-right` | Public | `var(--mp-sys-space-5)` | Local CSS<br>`margin-inline-end`, `padding-inline-end` |
| `--mp-cascader-panel-column-max-height` | Public | `200px` | Local CSS<br>`max-height` |
| `--mp-cascader-panel-column-min-width` | Public | `120px` | Local CSS<br>`min-width` |
| `--mp-cascader-popup-border-color` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`border`, `border-inline-end`, `border-top` |
| `--mp-cascader-popup-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-cascader-popup-box-shadow` | Public | `0 4px 10px rgba(0, 0, 0, 0.1)` | Local CSS<br>`box-shadow` |
| `--mp-cascader-popup-max-height` | Public | `200px` | Local CSS<br>`height` |
| `--mp-cascader-popup-padding-vertical` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`padding`, `padding-block-end` |
| `--mp-cascader-size-item-height` | Public | `36px` | Local CSS<br>`height`, `line-height` |
| `--mp-cascader-size-item-icon` | Public | `12px` | Local CSS<br>`height`, `width` |
| `--mp-cascader-slide-margin` | Public | `120px` | Local CSS<br>`margin-inline-start` |

</div>

## cell

Source: `src/cell/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-cell-border-color` | Public | `var(--mp-color-border-2)` | Local CSS<br>`border-bottom` |
| `--mp-cell-border-left` | Public | `16px` | Local CSS<br>`left` |
| `--mp-cell-border-right` | Public | `16px` | Local CSS<br>`right` |
| `--mp-cell-color` | Public | `var(--mp-color-text)` | Local CSS<br>`color` |
| `--mp-cell-description-color` | Public | `rgba(0, 0, 0, 0.6)` | Local CSS<br>`color` |
| `--mp-cell-description-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-cell-description-margin-top` | Public | `4px` | Local CSS<br>`margin-top` |
| `--mp-cell-extra-left` | Public | `8px` | Local CSS<br>`margin-inline-start` |
| `--mp-cell-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-cell-icon-right` | Public | `8px` | Local CSS<br>`margin-inline-end` |
| `--mp-cell-min-height` | Public | `40px` | Local CSS<br>`min-height` |
| `--mp-cell-padding` | Public | `10px 16px` | Local CSS<br>`padding` |

</div>

## checkbox

Source: `src/checkbox/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-checkbox-action-padding` | Public | `6px` | Local CSS<br>`padding` |
| `--mp-checkbox-animation-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-checkbox-control-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background-color` |
| `--mp-checkbox-control-border-radius` | Public | `var(--mp-sys-radius-sm)` | Local CSS<br>`border-radius` |
| `--mp-checkbox-control-border-width` | Public | `var(--mp-sys-border-width)` | Local CSS<br>`border` |
| `--mp-checkbox-control-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-color`, `color` |
| `--mp-checkbox-control-color-checked` | Public | `var(--mp-sys-color-accent)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-control-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-checkbox-control-color-error` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`border-color`, `box-shadow`, `color` |
| `--mp-checkbox-control-size` | Public | `24px` | Local CSS<br>`height`, `width` |
| `--mp-checkbox-group-gap` | Public | `0` | Local CSS<br>`gap` |
| `--mp-checkbox-label-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-checkbox-label-gap` | Public | `0` | Local CSS<br>`margin-inline-start` |
| `--mp-checkbox-label-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-checkbox-label-text-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-checkbox-mark-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`background-color`, `color` |
| `--mp-checkbox-outline-border-radius` | Public | `var(--mp-sys-control-radius)` | Local CSS<br>`border-bottom-left-radius`, `border-bottom-right-radius`, `border-end-end-radius`, `border-end-start-radius`, `border-radius`, `border-start-end-radius`, `border-start-start-radius`, `border-top-left-radius`, `border-top-right-radius` |
| `--mp-checkbox-segment-border-radius` | Public | `var(--mp-sys-control-radius)` | Local CSS<br>`border-radius` |
| `--mp-checkbox-status-danger-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-status-danger-text-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`background-color`, `color` |
| `--mp-checkbox-status-default-color` | Public | `var(--mp-sys-color-status-default)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-status-default-text-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`background-color`, `color` |
| `--mp-checkbox-status-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-status-info-text-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`background-color`, `color` |
| `--mp-checkbox-status-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-status-primary-text-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`background-color`, `color` |
| `--mp-checkbox-status-secondary-color` | Public | `var(--mp-sys-color-status-secondary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-status-secondary-text-color` | Public | `var(--mp-sys-color-content-on-secondary)` | Local CSS<br>`background-color`, `color` |
| `--mp-checkbox-status-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-status-success-text-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`background-color`, `color` |
| `--mp-checkbox-status-tertiary-color` | Public | `var(--mp-sys-color-status-tertiary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-status-tertiary-text-color` | Public | `var(--mp-sys-color-content-on-tertiary)` | Local CSS<br>`background-color`, `color` |
| `--mp-checkbox-status-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-checkbox-status-warning-text-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`background-color`, `color` |

</div>

## code

Source: `src/code/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-code-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-code-line-height` | Public | `1.7` | Local CSS<br>`line-height` |

</div>

## collapse

Source: `src/collapse/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-collapse-border-color` | Public | `var(--mp-sys-surface-card-border-color)` | Local CSS<br>`border` |
| `--mp-collapse-border-radius` | Public | `var(--mp-sys-surface-card-radius)` | Local CSS<br>`border-bottom-left-radius`, `border-bottom-right-radius`, `border-radius`, `border-top-left-radius`, `border-top-right-radius` |
| `--mp-collapse-border-width` | Public | `var(--mp-sys-surface-card-border-width)` | Local CSS<br>`border`, `margin-top` |
| `--mp-collapse-box-shadow` | Public | `var(--mp-sys-surface-card-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-collapse-content-background-color` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background-color` |
| `--mp-collapse-content-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-collapse-content-padding-vertical` | Public | `10px` | Local CSS<br>`padding` |
| `--mp-collapse-content-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-collapse-content-text-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-collapse-expand-icon` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-collapse-expand-icon-active-transform` | Public | `rotate(-180deg)` | Local CSS<br>`transform` |
| `--mp-collapse-expand-icon-right-active-transform` | Public | `rotate(-180deg)` | Local CSS<br>`transform` |
| `--mp-collapse-expand-icon-right-transform` | Public | `rotate(0deg)` | Local CSS<br>`transform` |
| `--mp-collapse-expand-icon-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-collapse-expand-icon-spacing-text` | Public | `8px` | Local CSS<br>`gap` |
| `--mp-collapse-expand-icon-transform` | Public | `rotate(0deg)` | Local CSS<br>`transform` |
| `--mp-collapse-focus-color` | Public | `currentColor` | Needs review; do not depend on it |
| `--mp-collapse-focus-offset` | Public | `-2px` | Needs review; do not depend on it |
| `--mp-collapse-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-collapse-item-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-bottom` |
| `--mp-collapse-item-border-width` | Public | `1px` | Local CSS<br>`border-bottom` |
| `--mp-collapse-item-margin-top` | Public | `16px` | Local CSS<br>`margin-top` |
| `--mp-collapse-line-height` | Public | `1.5` | Local CSS<br>`line-height` |
| `--mp-collapse-motion-duration` | Public | `0.25s` | Local CSS<br>`transition` |
| `--mp-collapse-motion-easing` | Public | `ease` | Local CSS<br>`transition` |
| `--mp-collapse-title-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background`, `background-color` |
| `--mp-collapse-title-background-color-active` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background-color` |
| `--mp-collapse-title-background-color-disabled` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background-color` |
| `--mp-collapse-title-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-collapse-title-font-weight-active` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-collapse-title-line-height` | Public | `24px` | Local CSS<br>`line-height` |
| `--mp-collapse-title-padding-horizontal` | Public | `16px` | Local CSS<br>`padding` |
| `--mp-collapse-title-padding-vertical` | Public | `10px` | Local CSS<br>`padding` |
| `--mp-collapse-title-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-collapse-title-text-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |

</div>

## count-to

Source: `src/count-to/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-count-to-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-count-to-text-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |

</div>

## countdown

Source: `src/countdown/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-countdown-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-countdown-text-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |

</div>

## date

Source: `src/date/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-date-calendar-disabled-opacity` | Public | `0.4` | Local CSS<br>`opacity` |
| `--mp-date-calendar-line-height` | Public | `60px` | Local CSS<br>`grid-auto-rows` |
| `--mp-date-calendar-month-height` | Public | `320px` | Needs review; do not depend on it |
| `--mp-date-calendar-row-height` | Public | `38px` | Local CSS<br>`grid-auto-rows`, `height`, `line-height` |
| `--mp-date-calendar-scroll-height` | Public | `320px` | Local CSS<br>`height` |
| `--mp-date-calendar-selected-background-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background` |
| `--mp-date-calendar-selected-color` | Public | `var(--mp-button-solid-text-color)` | Local CSS<br>`color` |
| `--mp-date-calendar-today-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`background` |
| `--mp-date-input-trigger-outline-color` | Public | `var(--mp-sys-color-action-primary)` | Needs review; do not depend on it |
| `--mp-date-input-trigger-outline-offset` | Public | `var(--mp-sys-space-1)` | Needs review; do not depend on it |
| `--mp-date-input-trigger-outline-width` | Public | `var(--mp-sys-space-1)` | Needs review; do not depend on it |
| `--mp-date-input-trigger-padding` | Public | `0` | Local CSS<br>`padding` |
| `--mp-date-picker-actions-padding` | Public | `0 8px 12px 8px` | Local CSS<br>`padding` |
| `--mp-date-picker-body-background-color` | Public | `#fff` | Local CSS<br>`background`, `background-color` |
| `--mp-date-picker-body-height` | Public | `280px` | Local CSS<br>`height`, `min-height` |
| `--mp-date-picker-body-padding` | Public | `0` | Local CSS<br>`padding` |
| `--mp-date-picker-border-radius` | Public | `4px` | Local CSS<br>`border-radius` |
| `--mp-date-picker-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-date-picker-header-arrow-filter` | Public | `opacity(0.54)` | Local CSS<br>`filter` |
| `--mp-date-picker-header-color` | Public | `#555` | Local CSS<br>`color` |
| `--mp-date-picker-header-padding` | Public | `4px 16px` | Local CSS<br>`padding` |
| `--mp-date-picker-main-color` | Public | `rgba(0, 0, 0, 0.87)` | Local CSS<br>`color` |
| `--mp-date-picker-min-width` | Public | `290px` | Local CSS<br>`min-width` |
| `--mp-date-picker-panel-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background`, `box-shadow` |
| `--mp-date-picker-panel-border` | Public | `var(--mp-color-border-2)` | Local CSS<br>`border` |
| `--mp-date-picker-panel-border-radius` | Public | `8px` | Local CSS<br>`border-radius` |
| `--mp-date-picker-panel-date-width` | Public | `265px` | Local CSS<br>`min-width`, `width` |
| `--mp-date-picker-panel-preferred-width` | Public | `var(--mp-date-picker-popover-width)` | Local CSS<br>`width` |
| `--mp-date-picker-popover-gap` | Public | `32px` | Local CSS<br>`max-height`, `max-width` |
| `--mp-date-picker-popover-max-height` | Public | `calc(100dvh - var(--mp-date-picker-popover-gap))` | Local CSS<br>`max-height` |
| `--mp-date-picker-popover-width` | Public | `calc(var(--mp-date-picker-panel-date-width) + 2px)` | Local CSS<br>`width` |
| `--mp-date-picker-range-background-color` | Public | `var(--mp-sys-color-state-selected)` | Local CSS<br>`background` |
| `--mp-date-picker-range-disabled-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background` |
| `--mp-date-picker-range-preview-background-color` | Public | `var(--mp-color-fill-2)` | Local CSS<br>`background` |
| `--mp-date-picker-range-preview-outline` | Public | `1px dashed var(--mp-sys-color-action-primary)` | Local CSS<br>`outline` |
| `--mp-date-picker-title-background-color` | Public | `var(--mp-date-picker-body-background-color)` | Local CSS<br>`background` |
| `--mp-date-picker-title-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-date-picker-title-date-font-size` | Public | `34px` | Local CSS<br>`font-size` |
| `--mp-date-picker-title-date-font-weight` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-date-picker-title-date-height` | Public | `48px` | Local CSS<br>`min-height` |
| `--mp-date-picker-title-date-justify-content` | Public | `normal` | Local CSS<br>`justify-content` |
| `--mp-date-picker-title-date-range-font-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-date-picker-title-height` | Public | `105px` | Local CSS<br>`min-height` |
| `--mp-date-picker-title-hint-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-date-picker-title-hint-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-date-picker-title-padding` | Public | `16px` | Local CSS<br>`padding` |
| `--mp-date-picker-title-year-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-date-picker-title-year-font-weight` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-date-picker-title-year-margin-bottom` | Public | `8px` | Local CSS<br>`margin-bottom` |
| `--mp-date-picker-title-year-min-height` | Public | `21px` | Local CSS<br>`min-height` |
| `--mp-date-picker-wheel-font-size` | Public | `5cqi` | Cross-component CSS<br>`font-size` |
| `--mp-date-title-font-size` | Public | `var(--mp-picker-title-font-size, 16px)` | Local CSS<br>`font-size` |
| `--mp-date-title-text-color` | Public | `var(--mp-picker-title-text-color, #555)` | Local CSS<br>`color` |
| `--mp-date-toolbar-height` | Public | `var(--mp-picker-toolbar-height, 44px)` | Local CSS<br>`height` |
| `--mp-date-toolbar-padding` | Public | `var(--mp-picker-toolbar-padding, 0 4px)` | Local CSS<br>`padding` |
| `--mp-day-picker-content-item-button-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-day-picker-content-item-button-height` | Public | `32px` | Local CSS<br>`height`, `inset-inline-end`, `inset-inline-start`, `top`, `width` |
| `--mp-day-picker-content-item-button-width` | Public | `32px` | Local CSS<br>`width` |
| `--mp-day-picker-content-item-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-day-picker-content-item-min-height` | Public | `21px` | Local CSS<br>`min-height` |
| `--mp-day-picker-content-item-padding` | Public | `2px 0` | Local CSS<br>`padding` |
| `--mp-day-picker-content-item-width` | Public | `14.28%` | Local CSS<br>`width` |
| `--mp-day-picker-head-item-color` | Public | `rgba(0, 0, 0, 0.38)` | Local CSS<br>`color` |
| `--mp-day-picker-head-item-font-weight` | Public | `600` | Local CSS<br>`font-weight` |
| `--mp-day-picker-head-item-padding` | Public | `8px 0` | Local CSS<br>`padding` |
| `--mp-month-picker-item-button-max-width` | Public | `140px` | Local CSS<br>`max-width` |
| `--mp-month-picker-item-height` | Public | `56px` | Local CSS<br>`height` |
| `--mp-month-picker-item-width` | Public | `33%` | Local CSS<br>`width` |
| `--mp-month-picker-padding` | Public | `0 12px` | Local CSS<br>`padding` |
| `--mp-year-picker-item-button-max-width` | Public | `140px` | Local CSS<br>`max-width` |
| `--mp-year-picker-item-height` | Public | `56px` | Local CSS<br>`height` |
| `--mp-year-picker-item-width` | Public | `33%` | Local CSS<br>`width` |
| `--mp-year-picker-padding` | Public | `0 12px` | Local CSS<br>`padding` |

</div>

## date-range

Source: `src/date-range/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-date-range-picker-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background`, `background-color`, `background-image` |
| `--mp-date-range-picker-border-radius` | Public | `var(--mp-date-picker-border-radius, 4px)` | Local CSS<br>`border-radius` |
| `--mp-date-range-picker-column-label-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-date-range-picker-column-label-font-size` | Public | `var(--mp-internal-temporal-panel-column-label-font-size)` | Local CSS<br>`font-size` |
| `--mp-date-range-picker-column-label-height` | Public | `var(--mp-internal-temporal-panel-column-label-height)` | Local CSS<br>`height` |
| `--mp-date-range-picker-quick-time-width` | Public | `calc(var(--mp-internal-temporal-panel-quick-time-width) - 20px)` | Needs review; do not depend on it |
| `--mp-date-range-picker-summary-active-background-color` | Public | `var(--mp-sys-color-state-selected)` | Local CSS<br>`background` |
| `--mp-date-range-picker-summary-background-color` | Public | `var(--mp-internal-temporal-panel-summary-background-color)` | Local CSS<br>`background` |
| `--mp-date-range-picker-summary-touch-height` | Public | `var(--mp-internal-temporal-panel-touch-height)` | Local CSS<br>`min-height` |
| `--mp-date-range-picker-value-active-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`background`, `color` |
| `--mp-date-range-picker-value-date-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-date-range-picker-values-font-weight` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-date-range-title-font-size` | Public | `var(--mp-picker-title-font-size, 16px)` | Local CSS<br>`font-size` |
| `--mp-date-range-title-text-color` | Public | `var(--mp-picker-title-text-color, #555)` | Local CSS<br>`color` |
| `--mp-date-range-toolbar-height` | Public | `var(--mp-picker-toolbar-height, 44px)` | Local CSS<br>`height` |
| `--mp-date-range-toolbar-padding` | Public | `var(--mp-picker-toolbar-padding, 0 4px)` | Local CSS<br>`padding` |

</div>

## dialog

Source: `src/dialog/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-dialog-actions-button-gap` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`margin-inline-start` |
| `--mp-dialog-actions-padding` | Public | `0 12px 12px` | Local CSS<br>`padding` |
| `--mp-dialog-animation-duration` | Public | `var(--mp-sys-motion-duration-slow)` | Local CSS<br>`transition` |
| `--mp-dialog-animation-easing` | Public | `var(--mp-sys-motion-easing-standard)` | Local CSS<br>`transition` |
| `--mp-dialog-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-dialog-background-color` | Public | `var(--mp-sys-color-surface-raised)` | Local CSS<br>`background` |
| `--mp-dialog-border-color` | Public | `var(--mp-sys-popup-border-color)` | Local CSS<br>`border` |
| `--mp-dialog-border-radius` | Public | `var(--mp-sys-popup-radius)` | Local CSS<br>`border-radius` |
| `--mp-dialog-border-width` | Public | `var(--mp-sys-popup-border-width)` | Local CSS<br>`border` |
| `--mp-dialog-box-shadow` | Public | `var(--mp-sys-shadow-lg)` | Local CSS<br>`box-shadow` |
| `--mp-dialog-close-button-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-dialog-close-button-font-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-dialog-close-button-inset-inline-end` | Public | `0` | Local CSS<br>`margin-inline-end` |
| `--mp-dialog-close-button-size` | Public | `40px` | Local CSS<br>`height`, `width` |
| `--mp-dialog-content-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-dialog-content-line-height` | Public | `24px` | Local CSS<br>`line-height` |
| `--mp-dialog-content-padding` | Public | `12px 20px` | Local CSS<br>`padding` |
| `--mp-dialog-content-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-dialog-divider-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-bottom` |
| `--mp-dialog-divider-width` | Public | `1px` | Local CSS<br>`border-bottom` |
| `--mp-dialog-fullscreen-height` | Public | `100vh`<br>`100dvh` | Local CSS<br>`height` |
| `--mp-dialog-fullscreen-width` | Public | `100vw` | Local CSS<br>`width` |
| `--mp-dialog-margin-top` | Public | `0` | Local CSS<br>`margin-top` |
| `--mp-dialog-max-height` | Public | `90vh`<br>`80dvh` | Local CSS<br>`max-height` |
| `--mp-dialog-overlay-background-color` | Public | `var(--mp-sys-color-scrim)` | Local CSS<br>`background-color` |
| `--mp-dialog-simple-actions-gap` | Public | `0` | Local CSS<br>`margin-top` |
| `--mp-dialog-simple-border-radius` | Public | `var(--mp-sys-popup-radius)` | Local CSS<br>`border-radius` |
| `--mp-dialog-simple-content-gap` | Public | `0` | Local CSS<br>`margin-top` |
| `--mp-dialog-simple-padding` | Public | `20px` | Local CSS<br>`padding` |
| `--mp-dialog-simple-width` | Public | `280px` | Local CSS<br>`width` |
| `--mp-dialog-status-danger-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-dialog-status-icon-gap` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`margin-inline-end` |
| `--mp-dialog-status-icon-size` | Public | `18px` | Local CSS<br>`font-size` |
| `--mp-dialog-status-info-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-dialog-status-success-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-dialog-status-warning-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |
| `--mp-dialog-title-font-size` | Public | `var(--mp-sys-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-dialog-title-font-weight` | Public | `var(--mp-sys-font-weight-regular)` | Local CSS<br>`font-weight` |
| `--mp-dialog-title-justify` | Public | `space-between` | Local CSS<br>`justify-content` |
| `--mp-dialog-title-min-height` | Public | `0` | Local CSS<br>`min-height` |
| `--mp-dialog-title-padding` | Public | `20px 20px 0` | Local CSS<br>`padding` |
| `--mp-dialog-title-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-dialog-width` | Public | `280px` | Local CSS<br>`width` |

</div>

## divider

Source: `src/divider/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-divider-border-width` | Public | `1px` | Local CSS<br>`border-inline-start-width`, `border-top-width` |
| `--mp-divider-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-inline-start-color`, `border-top-color` |
| `--mp-divider-orientation-horizontal-inset-lg` | Public | `32px` | Local CSS<br>`margin-inline-end`, `margin-inline-start`, `max-width` |
| `--mp-divider-orientation-horizontal-inset-md` | Public | `24px` | Local CSS<br>`margin-inline-end`, `margin-inline-start`, `max-width` |
| `--mp-divider-orientation-horizontal-inset-sm` | Public | `16px` | Local CSS<br>`margin-inline-end`, `margin-inline-start`, `max-width` |
| `--mp-divider-orientation-horizontal-inset-xl` | Public | `40px` | Local CSS<br>`margin-inline-end`, `margin-inline-start`, `max-width` |
| `--mp-divider-orientation-horizontal-inset-xs` | Public | `12px` | Local CSS<br>`margin-inline-end`, `margin-inline-start`, `max-width` |
| `--mp-divider-orientation-horizontal-spacing-lg` | Public | `24px` | Local CSS<br>`margin-block-end`, `margin-block-start` |
| `--mp-divider-orientation-horizontal-spacing-md` | Public | `16px` | Local CSS<br>`margin-block-end`, `margin-block-start` |
| `--mp-divider-orientation-horizontal-spacing-sm` | Public | `12px` | Local CSS<br>`margin-block-end`, `margin-block-start` |
| `--mp-divider-orientation-horizontal-spacing-xl` | Public | `32px` | Local CSS<br>`margin-block-end`, `margin-block-start` |
| `--mp-divider-orientation-horizontal-spacing-xs` | Public | `8px` | Local CSS<br>`margin-block-end`, `margin-block-start` |
| `--mp-divider-orientation-vertical-inset-lg` | Public | `8px` | Local CSS<br>`margin-block-end`, `margin-block-start`, `max-height` |
| `--mp-divider-orientation-vertical-inset-md` | Public | `6px` | Local CSS<br>`margin-block-end`, `margin-block-start`, `max-height` |
| `--mp-divider-orientation-vertical-inset-sm` | Public | `4px` | Local CSS<br>`margin-block-end`, `margin-block-start`, `max-height` |
| `--mp-divider-orientation-vertical-inset-xl` | Public | `12px` | Local CSS<br>`margin-block-end`, `margin-block-start`, `max-height` |
| `--mp-divider-orientation-vertical-inset-xs` | Public | `2px` | Local CSS<br>`margin-block-end`, `margin-block-start`, `max-height` |
| `--mp-divider-orientation-vertical-spacing-lg` | Public | `16px` | Local CSS<br>`margin-inline-end`, `margin-inline-start` |
| `--mp-divider-orientation-vertical-spacing-md` | Public | `12px` | Local CSS<br>`margin-inline-end`, `margin-inline-start` |
| `--mp-divider-orientation-vertical-spacing-sm` | Public | `8px` | Local CSS<br>`margin-inline-end`, `margin-inline-start` |
| `--mp-divider-orientation-vertical-spacing-xl` | Public | `24px` | Local CSS<br>`margin-inline-end`, `margin-inline-start` |
| `--mp-divider-orientation-vertical-spacing-xs` | Public | `4px` | Local CSS<br>`margin-inline-end`, `margin-inline-start` |
| `--mp-divider-text-align-inset` | Public | `24px` | Local CSS<br>`height`, `width` |
| `--mp-divider-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-divider-text-padding` | Public | `8px` | Local CSS<br>`padding` |

</div>

## ellipsis

Source: `src/ellipsis/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-ellipsis-focus-color` | Public | `var(--mp-sys-color-action-primary)` | Needs review; do not depend on it |
| `--mp-ellipsis-focus-offset` | Public | `2px` | Needs review; do not depend on it |
| `--mp-ellipsis-focus-width` | Public | `2px` | Needs review; do not depend on it |

</div>

## empty

Source: `src/empty/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-empty-description-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`color` |
| `--mp-empty-description-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-empty-description-line-height` | Public | `1.5` | Local CSS<br>`line-height` |
| `--mp-empty-extra-margin-top` | Public | `20px` | Local CSS<br>`margin-top` |
| `--mp-empty-icon-color` | Public | `var(--mp-sys-color-content-decorative)` | Local CSS<br>`color` |
| `--mp-empty-image-margin-bottom` | Public | `4px` | Local CSS<br>`margin-bottom` |
| `--mp-empty-padding` | Public | `20px` | Local CSS<br>`padding` |
| `--mp-empty-size-lg` | Public | `140px` | Local CSS<br>`font-size`, `height`, `width` |
| `--mp-empty-size-md` | Public | `120px` | Local CSS<br>`font-size`, `height`, `width` |
| `--mp-empty-size-sm` | Public | `100px` | Local CSS<br>`font-size`, `height`, `width` |
| `--mp-empty-size-xl` | Public | `160px` | Local CSS<br>`font-size`, `height`, `width` |
| `--mp-empty-size-xs` | Public | `80px` | Local CSS<br>`font-size`, `height`, `width` |

</div>

## fab

Source: `src/fab/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-fab-action-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-fab-action-margin` | Public | `6px` | Local CSS<br>`margin` |
| `--mp-fab-action-size` | Public | `40px` | Local CSS<br>`height`, `min-width`, `width` |
| `--mp-fab-actions-padding` | Public | `10px 0` | Local CSS<br>`padding` |
| `--mp-fab-bottom` | Public | `16px` | Local CSS<br>`bottom` |
| `--mp-fab-left` | Public | `16px` | Local CSS<br>`left` |
| `--mp-fab-right` | Public | `16px` | Local CSS<br>`right` |
| `--mp-fab-top` | Public | `70px` | Local CSS<br>`top` |
| `--mp-fab-transition-standard-easing` | Public | `cubic-bezier(0.4, 0, 0.2, 1)` | Local CSS<br>`transition` |
| `--mp-fab-trigger-active-icon-size` | Public | `22px` | Local CSS<br>`font-size` |
| `--mp-fab-trigger-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-fab-trigger-inactive-icon-size` | Public | `26px` | Local CSS<br>`font-size` |
| `--mp-fab-trigger-size` | Public | `56px` | Local CSS<br>`height`, `min-width`, `width` |

</div>

## field-decorator

Source: `src/field-decorator/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-field-blur-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`border-bottom`, `color` |
| `--mp-field-border-radius` | Public | `var(--mp-sys-control-radius)` | Local CSS<br>`border-end-end-radius`, `border-end-start-radius`, `border-radius`, `border-start-end-radius`, `border-start-start-radius` |
| `--mp-field-border-width` | Public | `var(--mp-sys-control-border-width)` | Local CSS<br>`border`, `border-bottom`, `margin-inline-start`, `margin-left`, `min-height`, `padding-inline-start` |
| `--mp-field-box-shadow` | Public | `none` | Local CSS<br>`box-shadow` |
| `--mp-field-caret-color` | Public | `currentColor` | Cross-component CSS<br>`caret-color` |
| `--mp-field-clear-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-field-clear-icon-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-field-clear-icon-size` | Public | `var(--mp-field-icon-size)` | Local CSS<br>`font-size` |
| `--mp-field-clear-padding` | Public | `4px` | Local CSS<br>`padding` |
| `--mp-field-clear-visibility` | Public | `visible` | Local CSS<br>`visibility` |
| `--mp-field-content-gap` | Public | `8px` | Local CSS<br>`gap`, `padding-inline-end`, `padding-inline-start` |
| `--mp-field-content-padding-vertical` | Public | `8px` | Local CSS<br>`padding`, `top` |
| `--mp-field-control-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-field-control-text-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`-webkit-text-fill-color`, `color` |
| `--mp-field-error-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`border-bottom-color`, `border-color`, `color` |
| `--mp-field-focus-color` | Public | `var(--mp-sys-color-accent)` | Local CSS<br>`border-bottom-color`, `color` |
| `--mp-field-hint-duration` | Public | `0.2s` | Local CSS<br>`transition` |
| `--mp-field-hint-scale` | Public | `0.75` | Local CSS<br>`font-size`, `top`, `transform` |
| `--mp-field-hint-space` | Public | `4px` | Local CSS<br>`padding`, `padding-inline-start` |
| `--mp-field-icon-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-field-line-height` | Public | `1.5` | Local CSS<br>`line-height`, `padding-block`, `top` |
| `--mp-field-loading-color` | Public | `var(--mp-field-focus-color)` | Local CSS<br>`color` |
| `--mp-field-loading-duration` | Public | `1s` | Local CSS<br>`animation` |
| `--mp-field-loading-line-size` | Public | `2px` | Local CSS<br>`height` |
| `--mp-field-padding-horizontal` | Public | `16px` | Local CSS<br>`inset-inline-start`, `margin-inline-end`, `margin-inline-start`, `max-width`, `padding`, `padding-inline-end`, `padding-inline-start`, `width` |
| `--mp-field-placeholder-text-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`color` |
| `--mp-field-prefix-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-field-size-lg-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-field-size-lg-height` | Public | `var(--mp-sys-control-height-lg)` | Local CSS<br>`flex`, `height`, `min-height`, `padding-block` |
| `--mp-field-size-md-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-field-size-md-height` | Public | `var(--mp-sys-control-height-sm)` | Local CSS<br>`flex`, `height`, `min-height`, `padding-block` |
| `--mp-field-size-sm-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-field-size-sm-height` | Public | `calc(var(--mp-sys-control-height-xs) - 4px)` | Local CSS<br>`flex`, `height`, `min-height`, `padding-block` |
| `--mp-field-size-xl-font-size` | Public | `18px` | Local CSS<br>`font-size` |
| `--mp-field-size-xl-height` | Public | `calc(var(--mp-sys-control-height-xl) + 4px)` | Local CSS<br>`flex`, `height`, `min-height`, `padding-block` |
| `--mp-field-size-xs-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-field-size-xs-height` | Public | `calc(var(--mp-sys-control-height-xs) - 12px)` | Local CSS<br>`flex`, `height`, `min-height`, `padding-block` |
| `--mp-field-status-danger-background-color` | Public | `var(--mp-field-variant-filled-background-color-error)` | Local CSS<br>`background` |
| `--mp-field-status-danger-color` | Public | `var(--mp-field-error-color)` | Local CSS<br>`border-bottom-color`, `border-color`, `color` |
| `--mp-field-status-info-background-color` | Public | `color-mix(in srgb, var(--mp-field-status-info-color) 12%, var(--mp-field-variant-filled-background-color))` | Local CSS<br>`background` |
| `--mp-field-status-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background`, `border-bottom-color`, `border-color`, `color` |
| `--mp-field-status-primary-background-color` | Public | `color-mix(in srgb, var(--mp-field-status-primary-color) 12%, var(--mp-field-variant-filled-background-color))` | Local CSS<br>`background` |
| `--mp-field-status-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background`, `border-bottom-color`, `border-color`, `color` |
| `--mp-field-status-secondary-background-color` | Public | `color-mix(in srgb, var(--mp-field-status-secondary-color) 10%, var(--mp-field-variant-filled-background-color))` | Local CSS<br>`background` |
| `--mp-field-status-secondary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background`, `border-bottom-color`, `border-color`, `color` |
| `--mp-field-status-success-background-color` | Public | `color-mix(in srgb, var(--mp-field-status-success-color) 12%, var(--mp-field-variant-filled-background-color))` | Local CSS<br>`background` |
| `--mp-field-status-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background`, `border-bottom-color`, `border-color`, `color` |
| `--mp-field-status-tertiary-background-color` | Public | `color-mix(in srgb, var(--mp-field-status-tertiary-color) 10%, var(--mp-field-variant-filled-background-color))` | Local CSS<br>`background` |
| `--mp-field-status-tertiary-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`background`, `border-bottom-color`, `border-color`, `color` |
| `--mp-field-status-warning-background-color` | Public | `color-mix(in srgb, var(--mp-field-status-warning-color) 12%, var(--mp-field-variant-filled-background-color))` | Local CSS<br>`background` |
| `--mp-field-status-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background`, `border-bottom-color`, `border-color`, `color` |
| `--mp-field-suffix-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-field-variant-filled-background-color` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background` |
| `--mp-field-variant-filled-background-color-disabled` | Public | `var(--mp-color-fill-2)` | Local CSS<br>`background` |
| `--mp-field-variant-filled-background-color-error` | Public | `color-mix(in srgb, var(--mp-sys-color-status-danger) var(--mp-sys-recipe-tonal-mix), var(--mp-sys-color-surface-default))` | Local CSS<br>`background` |
| `--mp-field-variant-filled-background-color-focus` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`background` |
| `--mp-field-variant-filled-background-color-hover` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background` |
| `--mp-field-variant-outline-background-color` | Public | `transparent` | Local CSS<br>`background` |
| `--mp-field-variant-outline-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border`, `border-color` |
| `--mp-field-variant-outline-border-color-disabled` | Public | `var(--mp-sys-color-border-subtle)` | Local CSS<br>`border-color` |
| `--mp-field-variant-outline-border-color-error` | Public | `var(--mp-sys-color-status-danger)` | Needs review; do not depend on it |
| `--mp-field-variant-outline-border-color-focus` | Public | `var(--mp-sys-color-accent)` | Local CSS<br>`border-color` |
| `--mp-field-variant-outline-border-color-hover` | Public | `color-mix(in srgb, var(--mp-field-variant-outline-border-color) 80%, var(--mp-sys-color-border-strong))` | Local CSS<br>`border-color` |
| `--mp-field-variant-standard-line-color` | Public | `var(--mp-field-blur-color)` | Local CSS<br>`border-bottom` |
| `--mp-field-variant-standard-line-color-disabled` | Public | `var(--mp-sys-color-border-subtle)` | Local CSS<br>`border-bottom-color` |
| `--mp-field-variant-standard-line-color-error` | Public | `var(--mp-field-error-color)` | Needs review; do not depend on it |
| `--mp-field-variant-standard-line-color-focus` | Public | `var(--mp-field-focus-color)` | Local CSS<br>`border-bottom-color` |
| `--mp-field-variant-standard-line-size` | Public | `1px` | Local CSS<br>`border-bottom` |
| `--mp-field-variant-standard-line-size-focus` | Public | `2px` | Local CSS<br>`border-bottom-width` |

</div>

## floating-panel

Source: `src/floating-panel/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-floating-panel-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-floating-panel-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color`, `box-shadow` |
| `--mp-floating-panel-border-color` | Public | `var(--mp-sys-popup-border-color)` | Local CSS<br>`border-top` |
| `--mp-floating-panel-border-radius` | Public | `var(--mp-sys-radius-lg)` | Local CSS<br>`border-top-left-radius`, `border-top-right-radius` |
| `--mp-floating-panel-border-top` | Public | `none` | Needs review; do not depend on it |
| `--mp-floating-panel-border-width` | Public | `var(--mp-sys-popup-border-width)` | Local CSS<br>`border-top` |
| `--mp-floating-panel-box-shadow` | Public | `var(--mp-sys-shadow-lg)` | Local CSS<br>`box-shadow` |
| `--mp-floating-panel-header-height` | Public | `30px` | Local CSS<br>`height` |
| `--mp-floating-panel-toolbar-background-color` | Public | `#ddd` | Local CSS<br>`background` |
| `--mp-floating-panel-toolbar-border-radius` | Public | `10px` | Local CSS<br>`border-radius` |
| `--mp-floating-panel-toolbar-height` | Public | `3px` | Local CSS<br>`height` |
| `--mp-floating-panel-toolbar-width` | Public | `20px` | Local CSS<br>`width` |
| `--mp-floating-panel-transition-timing-function` | Public | `cubic-bezier(0.18, 0.89, 0.32, 1.28)` | Runtime reference (not visibility proof)<br>`floating-panel/FloatingPanel.vue` |
| `--mp-floating-panel-z-index` | Public | `999` | Local CSS<br>`z-index` |

</div>

## form

Source: `src/form/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-form-extra-margin-top` | Public | `6px` | Local CSS<br>`margin-top` |
| `--mp-form-extra-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-form-extra-text-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-form-help-line-height` | Public | `1.4` | Local CSS<br>`line-height` |
| `--mp-form-item-asterisk-margin` | Public | `4px` | Local CSS<br>`margin-inline-end`, `margin-inline-start` |
| `--mp-form-item-label-gap` | Public | `12px` | Local CSS<br>`margin-inline-end`, `padding-inline-end` |
| `--mp-form-item-label-width` | Public | `88px` | Local CSS<br>`flex`, `width` |
| `--mp-form-label-line-height` | Public | `1.4` | Local CSS<br>`line-height` |
| `--mp-form-label-min-height` | Public | `24px` | Local CSS<br>`min-height` |
| `--mp-form-label-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-form-required-symbol-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-form-size-md-item-margin-bottom` | Public | `16px` | Local CSS<br>`margin-bottom`, `padding-block-start` |
| `--mp-form-size-md-label-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-form-tooltip-margin-left` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`padding-inline-start` |
| `--mp-form-tooltip-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-form-vertical-label-margin-bottom` | Public | `8px` | Local CSS<br>`margin-bottom` |

</div>

## form-details

Source: `src/form-details/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-form-details-error-message-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-form-details-extra-message-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-form-details-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-form-details-margin-top` | Public | `6px` | Local CSS<br>`margin-top` |
| `--mp-form-details-message-margin-right` | Public | `4px` | Local CSS<br>`margin-inline-end` |

</div>

## hover

Source: `src/hover/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-hover-overlay-focusing-opacity` | Public | `0.12` | Local CSS<br>`opacity` |
| `--mp-hover-overlay-opacity` | Public | `0.04` | Local CSS<br>`opacity` |
| `--mp-hover-transition-duration` | Public | `var(--mp-sys-motion-duration-fast)` | Local CSS<br>`transition` |

</div>

## icon

Source: `src/icon/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-icon-size` | Public | `inherit` | Local CSS<br>`font-size` |
| `--mp-icon-spin-duration` | Public | `1s` | Local CSS<br>`animation` |

</div>

## image

Source: `src/image/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-image-preview-arrow-background-color` | Public | `rgba(38, 38, 38, 0.92)` | Local CSS<br>`background-color` |
| `--mp-image-preview-arrow-background-color-hover` | Public | `rgba(56, 56, 56, 0.96)` | Local CSS<br>`background-color` |
| `--mp-image-preview-arrow-color` | Public | `#fff` | Local CSS<br>`color` |
| `--mp-image-preview-close-icon-right` | Public | `14px` | Local CSS<br>`inset-inline-end` |
| `--mp-image-preview-close-icon-top` | Public | `14px` | Local CSS<br>`top` |
| `--mp-image-preview-swipe-indicators-padding` | Public | `16px 0` | Local CSS<br>`padding` |
| `--mp-image-preview-swipe-indicators-text-color` | Public | `#ddd` | Local CSS<br>`color` |
| `--mp-image-preview-zoom-container-background-color` | Public | `#000` | Cross-component CSS<br>`background`, `background-color` |

</div>

## index-bar

Source: `src/index-bar/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-index-bar-list-bottom` | Public | `auto` | Local CSS<br>`bottom` |
| `--mp-index-bar-list-item-active-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-index-bar-list-item-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-index-bar-list-item-font-size` | Public | `var(--mp-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-index-bar-list-item-height` | Public | `14px` | Local CSS<br>`height` |
| `--mp-index-bar-list-item-padding` | Public | `0 10px` | Local CSS<br>`padding` |
| `--mp-index-bar-list-left` | Public | `auto` | Local CSS<br>`inset-inline-start` |
| `--mp-index-bar-list-right` | Public | `0` | Local CSS<br>`inset-inline-end` |
| `--mp-index-bar-list-top` | Public | `50%` | Local CSS<br>`top` |
| `--mp-index-bar-list-transform` | Public | `translate(0, -50%)` | Local CSS<br>`transform` |

</div>

## infinite-scroll

Source: `src/infinite-scroll/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-infinite-scroll-error-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-infinite-scroll-loading-gap` | Public | `8px` | Local CSS<br>`gap` |
| `--mp-infinite-scroll-status-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-infinite-scroll-status-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-infinite-scroll-status-min-height` | Public | `50px` | Local CSS<br>`min-height` |
| `--mp-infinite-scroll-status-padding` | Public | `12px 0` | Local CSS<br>`padding` |

</div>

## input

Source: `src/input/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-input-caret-color` | Public | `var(--mp-field-caret-color)` | Local CSS<br>`caret-color` |
| `--mp-input-control-font-size` | Public | `inherit` | Local CSS<br>`font-size` |
| `--mp-input-control-height` | Public | `auto` | Local CSS<br>`height` |
| `--mp-input-control-line-height` | Public | `inherit` | Local CSS<br>`line-height` |
| `--mp-input-control-padding-horizontal` | Public | `0` | Local CSS<br>`padding` |
| `--mp-input-counter-color` | Public | `var(--mp-field-suffix-text-color)` | Local CSS<br>`color` |
| `--mp-input-counter-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-input-feedback-danger-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-input-feedback-duration` | Public | `1s` | Local CSS<br>`animation` |
| `--mp-input-feedback-success-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-input-feedback-validating-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-input-feedback-warning-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |

</div>

## input-number

Source: `src/input-number/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-input-number-addon-background-color` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background` |
| `--mp-input-number-addon-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border` |
| `--mp-input-number-addon-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-input-number-border-radius` | Public | `var(--mp-field-border-radius)` | Local CSS<br>`border-end-end-radius`, `border-end-start-radius`, `border-start-end-radius`, `border-start-start-radius` |
| `--mp-input-number-border-width` | Public | `1px` | Local CSS<br>`border`, `border-bottom`, `border-end-end-radius`, `border-end-start-radius`, `border-inline-end`, `border-inline-start`, `border-start-end-radius`, `border-start-start-radius`, `border-top`, `margin-inline-start` |
| `--mp-input-number-caret-color` | Public | `var(--mp-field-caret-color)` | Local CSS<br>`caret-color` |
| `--mp-input-number-size-lg-step-button-width` | Public | `var(--mp-sys-control-height-lg)` | Local CSS<br>`width` |
| `--mp-input-number-size-md-step-button-width` | Public | `var(--mp-sys-control-height-md)` | Local CSS<br>`width` |
| `--mp-input-number-size-sm-step-button-width` | Public | `var(--mp-sys-control-height-sm)` | Local CSS<br>`width` |
| `--mp-input-number-size-xl-step-button-width` | Public | `var(--mp-sys-control-height-xl)` | Local CSS<br>`width` |
| `--mp-input-number-size-xs-step-button-width` | Public | `var(--mp-sys-control-height-xs)` | Local CSS<br>`width` |
| `--mp-input-number-step-button-active-background-color` | Public | `var(--mp-sys-color-state-selected)` | Local CSS<br>`background` |
| `--mp-input-number-step-button-background-color` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background` |
| `--mp-input-number-step-button-border-color` | Public | `var(--mp-sys-color-border-subtle)` | Local CSS<br>`border-inline-end`, `border-inline-start`, `border-top` |
| `--mp-input-number-step-button-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-input-number-step-button-disabled-color` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-input-number-step-button-hover-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background` |
| `--mp-input-number-step-button-icon-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-input-number-step-button-transition-duration` | Public | `0.2s` | Local CSS<br>`transition` |
| `--mp-input-number-step-button-width` | Public | `var(--mp-sys-control-height-md)` | Local CSS<br>`width` |

</div>

## input-tag

Source: `src/input-tag/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-input-tag-default-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-input-tag-disabled-text-color` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-input-tag-padding-horizontal` | Public | `4px` | Local CSS<br>`padding-inline-end`, `padding-inline-start` |
| `--mp-input-tag-size-lg-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-input-tag-size-lg-padding-vertical` | Public | `2px` | Local CSS<br>`padding-bottom`, `padding-top` |
| `--mp-input-tag-size-lg-tag-height` | Public | `28px` | Local CSS<br>`line-height`, `max-height`, `min-height` |
| `--mp-input-tag-size-md-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-input-tag-size-md-padding-vertical` | Public | `2px` | Local CSS<br>`padding-bottom`, `padding-top` |
| `--mp-input-tag-size-md-tag-height` | Public | `24px` | Local CSS<br>`line-height`, `max-height`, `min-height` |
| `--mp-input-tag-size-sm-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-input-tag-size-sm-padding-vertical` | Public | `2px` | Local CSS<br>`padding-bottom`, `padding-top` |
| `--mp-input-tag-size-sm-tag-height` | Public | `20px` | Local CSS<br>`line-height`, `max-height`, `min-height` |
| `--mp-input-tag-size-xl-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-input-tag-size-xl-padding-vertical` | Public | `4px` | Local CSS<br>`padding-bottom`, `padding-top` |
| `--mp-input-tag-size-xl-tag-height` | Public | `32px` | Local CSS<br>`line-height`, `max-height`, `min-height` |
| `--mp-input-tag-size-xs-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-input-tag-size-xs-padding-vertical` | Public | `0px` | Local CSS<br>`padding-bottom`, `padding-top` |
| `--mp-input-tag-size-xs-tag-height` | Public | `20px` | Local CSS<br>`line-height`, `max-height`, `min-height` |
| `--mp-input-tag-tag-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background-color` |
| `--mp-input-tag-tag-border-color` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`border-color` |
| `--mp-input-tag-tag-disabled-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background-color` |
| `--mp-input-tag-tag-disabled-border-color` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`border-color` |
| `--mp-input-tag-tag-focus-background-color` | Public | `var(--mp-sys-color-state-hover)` | Needs review; do not depend on it |
| `--mp-input-tag-tag-focus-border-color` | Public | `var(--mp-sys-color-state-hover)` | Needs review; do not depend on it |
| `--mp-input-tag-tag-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-input-tag-tag-margin-right` | Public | `4px` | Local CSS<br>`margin-inline-end` |
| `--mp-input-tag-tag-margin-y` | Public | `2px` | Local CSS<br>`margin-bottom`, `margin-top`, `max-height` |

</div>

## link

Source: `src/link/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-link-background-color-active` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`background-color` |
| `--mp-link-background-color-hover` | Public | `var(--mp-color-fill-2)` | Local CSS<br>`background-color` |
| `--mp-link-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-link-danger-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-link-default-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-link-disabled-color` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-link-focus-color` | Public | `currentColor` | Needs review; do not depend on it |
| `--mp-link-focus-offset` | Public | `2px` | Needs review; do not depend on it |
| `--mp-link-focus-opacity` | Public | `0.8` | Needs review; do not depend on it |
| `--mp-link-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-link-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-link-icon-size` | Public | `1em` | Local CSS<br>`font-size` |
| `--mp-link-info-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-link-line-height` | Public | `1.5` | Local CSS<br>`line-height` |
| `--mp-link-margin-icon-right` | Public | `0.25em` | Local CSS<br>`margin-inline-end` |
| `--mp-link-padding-horizontal` | Public | `0.25em` | Local CSS<br>`padding` |
| `--mp-link-padding-vertical` | Public | `1px` | Local CSS<br>`padding` |
| `--mp-link-primary-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-link-secondary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-link-size-icon` | Public | `var(--mp-link-icon-size)` | Local CSS<br>`font-size` |
| `--mp-link-size-lg-font-size` | Public | `var(--mp-sys-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-link-size-md-font-size` | Public | `var(--mp-link-font-size)` | Local CSS<br>`font-size` |
| `--mp-link-size-sm-font-size` | Public | `var(--mp-sys-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-link-size-xl-font-size` | Public | `var(--mp-sys-font-size-xl)` | Local CSS<br>`font-size` |
| `--mp-link-size-xs-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-link-spin-duration` | Public | `1s` | Local CSS<br>`animation` |
| `--mp-link-success-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-link-tertiary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-link-text-color` | Public | `var(--mp-link-primary-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-active` | Public | `var(--mp-link-text-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-default` | Public | `var(--mp-link-default-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-disabled` | Public | `var(--mp-link-disabled-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-error` | Public | `var(--mp-link-danger-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-error-active` | Public | `var(--mp-link-text-color-error)` | Local CSS<br>`color` |
| `--mp-link-text-color-error-disabled` | Public | `var(--mp-link-disabled-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-error-hover` | Public | `var(--mp-link-text-color-error)` | Local CSS<br>`color` |
| `--mp-link-text-color-error-loading` | Public | `var(--mp-link-disabled-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-hover` | Public | `var(--mp-link-text-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-info` | Public | `var(--mp-link-info-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-loading` | Public | `var(--mp-link-disabled-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-primary` | Public | `var(--mp-link-primary-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-secondary` | Public | `var(--mp-link-secondary-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-success` | Public | `var(--mp-link-success-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-success-active` | Public | `var(--mp-link-text-color-success)` | Local CSS<br>`color` |
| `--mp-link-text-color-success-disabled` | Public | `var(--mp-link-disabled-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-success-hover` | Public | `var(--mp-link-text-color-success)` | Local CSS<br>`color` |
| `--mp-link-text-color-success-loading` | Public | `var(--mp-link-disabled-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-tertiary` | Public | `var(--mp-link-tertiary-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-warning` | Public | `var(--mp-link-warning-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-warning-active` | Public | `var(--mp-link-text-color-warning)` | Local CSS<br>`color` |
| `--mp-link-text-color-warning-disabled` | Public | `var(--mp-link-disabled-color)` | Local CSS<br>`color` |
| `--mp-link-text-color-warning-hover` | Public | `var(--mp-link-text-color-warning)` | Local CSS<br>`color` |
| `--mp-link-text-color-warning-loading` | Public | `var(--mp-link-disabled-color)` | Local CSS<br>`color` |
| `--mp-link-transition-duration` | Public | `0.15s` | Local CSS<br>`transition` |
| `--mp-link-warning-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |

</div>

## list

Source: `src/list/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-list-background-color` | Public | `var(--mp-color-bg-1)` | Local CSS<br>`background` |
| `--mp-list-border-color` | Public | `var(--mp-sys-surface-card-border-color)` | Local CSS<br>`border`, `border-bottom`, `border-top` |
| `--mp-list-border-radius` | Public | `var(--mp-sys-surface-card-radius)` | Local CSS<br>`border-radius` |
| `--mp-list-border-width` | Public | `var(--mp-sys-surface-card-border-width)` | Local CSS<br>`border`, `border-bottom`, `border-top` |
| `--mp-list-box-shadow` | Public | `var(--mp-sys-surface-card-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-list-empty-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-list-empty-padding` | Public | `24px 16px` | Local CSS<br>`padding` |
| `--mp-list-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-list-font-size-header` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-list-font-weight-header` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-list-item-prefix-margin-right` | Public | `12px` | Local CSS<br>`margin-inline-end` |
| `--mp-list-item-suffix-margin-left` | Public | `12px` | Local CSS<br>`margin-inline-start` |
| `--mp-list-line-height` | Public | `1.5` | Local CSS<br>`line-height` |
| `--mp-list-line-height-header` | Public | `1.5` | Local CSS<br>`line-height` |
| `--mp-list-loading-padding` | Public | `16px` | Local CSS<br>`padding` |
| `--mp-list-size-lg-padding-horizontal-footer` | Public | `20px` | Local CSS<br>`padding` |
| `--mp-list-size-lg-padding-horizontal-header` | Public | `20px` | Local CSS<br>`padding` |
| `--mp-list-size-lg-padding-horizontal-item` | Public | `20px` | Local CSS<br>`padding` |
| `--mp-list-size-lg-padding-vertical-footer` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-lg-padding-vertical-header` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-lg-padding-vertical-item` | Public | `16px` | Local CSS<br>`padding` |
| `--mp-list-size-md-padding-horizontal-footer` | Public | `16px` | Local CSS<br>`padding` |
| `--mp-list-size-md-padding-horizontal-header` | Public | `16px` | Local CSS<br>`padding` |
| `--mp-list-size-md-padding-horizontal-item` | Public | `16px` | Local CSS<br>`padding` |
| `--mp-list-size-md-padding-vertical-footer` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-md-padding-vertical-header` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-md-padding-vertical-item` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-sm-padding-horizontal-footer` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-sm-padding-horizontal-header` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-sm-padding-horizontal-item` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-sm-padding-vertical-footer` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-sm-padding-vertical-header` | Public | `12px` | Local CSS<br>`padding` |
| `--mp-list-size-sm-padding-vertical-item` | Public | `8px` | Local CSS<br>`padding` |
| `--mp-list-text-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-list-text-color-header` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |

</div>

## loading

Source: `src/loading/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-loading-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color`, `color` |
| `--mp-loading-desc-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-loading-desc-margin` | Public | `8px 0 0` | Local CSS<br>`margin` |
| `--mp-loading-directive-z-index` | Public | `2000` | Local CSS<br>`z-index` |
| `--mp-loading-indicator-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-loading-opacity` | Public | `0.38` | Local CSS<br>`opacity` |
| `--mp-loading-overlay-background-color` | Public | `color-mix(in srgb, var(--mp-color-bg-white) 62%, transparent)` | Local CSS<br>`background` |

</div>

## loading-bar

Source: `src/loading-bar/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-loading-bar-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-loading-bar-error-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`background-color` |
| `--mp-loading-bar-height` | Public | `3px` | Local CSS<br>`height` |
| `--mp-loading-bar-transition-duration` | Public | `250ms` | Local CSS<br>`transition` |
| `--mp-loading-bar-transition-timing-function` | Public | `ease` | Local CSS<br>`transition` |

</div>

## mention

Source: `src/mention/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-mention-token-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |

</div>

## menu

Source: `src/menu/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-menu-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-menu-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-menu-border-color` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`background-color`, `border`, `border-top` |
| `--mp-menu-border-radius` | Public | `var(--mp-sys-popup-radius)` | Local CSS<br>`border-radius` |
| `--mp-menu-border-width` | Public | `var(--mp-sys-popup-border-width)` | Local CSS<br>`border` |
| `--mp-menu-box-shadow` | Public | `var(--mp-sys-popup-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-menu-group-title-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-menu-group-title-height` | Public | `20px` | Local CSS<br>`line-height` |
| `--mp-menu-group-title-padding` | Public | `4px 12px` | Local CSS<br>`padding` |
| `--mp-menu-group-title-text-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-menu-max-height` | Public | `278px` | Local CSS<br>`max-height` |
| `--mp-menu-option-arrow-icon-size` | Public | `18px` | Local CSS<br>`font-size` |
| `--mp-menu-option-arrow-padding` | Public | `0 6px 0 8px` | Local CSS<br>`padding` |
| `--mp-menu-option-background-color-disabled` | Public | `transparent` | Local CSS<br>`background` |
| `--mp-menu-option-background-color-hover` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background-color` |
| `--mp-menu-option-background-color-selected-hover` | Public | `var(--mp-menu-option-selected-background-color)` | Local CSS<br>`background-color` |
| `--mp-menu-option-disabled-color` | Public | `var(--mp-color-text-disabled)` | Local CSS<br>`color` |
| `--mp-menu-option-icon-margin-right` | Public | `8px` | Local CSS<br>`margin-inline-end` |
| `--mp-menu-option-lg-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-menu-option-lg-height` | Public | `46px` | Local CSS<br>`height` |
| `--mp-menu-option-md-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-menu-option-md-height` | Public | `38px` | Local CSS<br>`height` |
| `--mp-menu-option-padding` | Public | `0 12px` | Local CSS<br>`padding` |
| `--mp-menu-option-selected-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background-color` |
| `--mp-menu-option-selected-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-menu-option-sm-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-menu-option-sm-height` | Public | `30px` | Local CSS<br>`height` |
| `--mp-menu-option-suffix-margin-left` | Public | `16px` | Local CSS<br>`margin-inline-start` |
| `--mp-menu-option-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-menu-option-xl-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-menu-option-xl-height` | Public | `54px` | Local CSS<br>`height` |
| `--mp-menu-option-xs-font-size` | Public | `var(--mp-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-menu-option-xs-height` | Public | `24px` | Local CSS<br>`height` |
| `--mp-menu-padding` | Public | `4px 0` | Local CSS<br>`margin`, `padding` |
| `--mp-menu-padding-vertical` | Public | `4px` | Local CSS<br>`margin-top` |

</div>

## message

Source: `src/message/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-message-action-margin` | Public | `0 8px` | Local CSS<br>`margin` |
| `--mp-message-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-message-border-radius` | Public | `var(--mp-sys-popup-radius)` | Local CSS<br>`border-radius` |
| `--mp-message-border-width` | Public | `var(--mp-sys-popup-border-width)` | Needs review; do not depend on it |
| `--mp-message-box-shadow` | Public | `var(--mp-sys-popup-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-message-close-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-message-close-margin-right` | Public | `4px` | Local CSS<br>`margin-inline-end` |
| `--mp-message-close-size` | Public | `32px` | Local CSS<br>`height`, `width` |
| `--mp-message-content-padding` | Public | `14px 16px` | Local CSS<br>`padding` |
| `--mp-message-default-danger-background-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background-color` |
| `--mp-message-default-danger-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-default-danger-close-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`color` |
| `--mp-message-default-danger-content-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`color` |
| `--mp-message-default-danger-icon-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`color` |
| `--mp-message-default-default-background-color` | Public | `var(--mp-sys-color-status-default)` | Local CSS<br>`background-color` |
| `--mp-message-default-default-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-default-default-close-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-message-default-default-content-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-message-default-default-icon-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-message-default-info-background-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background-color` |
| `--mp-message-default-info-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-default-info-close-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`color` |
| `--mp-message-default-info-content-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`color` |
| `--mp-message-default-info-icon-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`color` |
| `--mp-message-default-primary-background-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-message-default-primary-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-default-primary-close-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-message-default-primary-content-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-message-default-primary-icon-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-message-default-success-background-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background-color` |
| `--mp-message-default-success-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-default-success-close-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`color` |
| `--mp-message-default-success-content-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`color` |
| `--mp-message-default-success-icon-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`color` |
| `--mp-message-default-warning-background-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background-color` |
| `--mp-message-default-warning-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-default-warning-close-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`color` |
| `--mp-message-default-warning-content-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`color` |
| `--mp-message-default-warning-icon-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`color` |
| `--mp-message-focus-outline-offset` | Public | `-4px` | Needs review; do not depend on it |
| `--mp-message-focus-outline-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-message-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-message-icon-font-size` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-message-icon-margin` | Public | `0 8px` | Local CSS<br>`margin` |
| `--mp-message-margin` | Public | `6px 24px` | Local CSS<br>`margin` |
| `--mp-message-text-danger-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-message-text-danger-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-text-danger-close-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-message-text-danger-content-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-message-text-danger-icon-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-message-text-default-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-message-text-default-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-text-default-close-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-text-default-content-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-text-default-icon-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-text-info-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-message-text-info-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-text-info-close-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-message-text-info-content-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-message-text-info-icon-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-message-text-primary-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-message-text-primary-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-text-primary-close-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-message-text-primary-content-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-message-text-primary-icon-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-message-text-success-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-message-text-success-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-text-success-close-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-message-text-success-content-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-message-text-success-icon-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-message-text-warning-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-message-text-warning-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-text-warning-close-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |
| `--mp-message-text-warning-content-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |
| `--mp-message-text-warning-icon-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |
| `--mp-message-tonal-danger-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-danger) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-message-tonal-danger-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-tonal-danger-close-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-danger-content-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-danger-icon-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-message-tonal-default-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-primary) var(--mp-sys-recipe-tonal-neutral-default), transparent)` | Local CSS<br>`background-color` |
| `--mp-message-tonal-default-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-tonal-default-close-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-default-content-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-default-icon-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-info-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-info) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-message-tonal-info-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-tonal-info-close-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-info-content-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-info-icon-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-message-tonal-primary-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-action-primary) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-message-tonal-primary-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-tonal-primary-close-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-primary-content-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-primary-icon-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-message-tonal-success-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-success) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-message-tonal-success-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-tonal-success-close-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-success-content-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-success-icon-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-message-tonal-warning-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-warning) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-message-tonal-warning-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-message-tonal-warning-close-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-warning-content-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-message-tonal-warning-icon-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |
| `--mp-message-transition-distance` | Public | `-12px` | Local CSS<br>`transform` |
| `--mp-message-transition-duration` | Public | `150ms` | Local CSS<br>`transition` |
| `--mp-message-transition-timing-function` | Public | `var(--mp-cubic-bezier)` | Local CSS<br>`transition` |
| `--mp-message-viewport-padding` | Public | `24px` | Local CSS<br>`max-width` |
| `--mp-message-width` | Public | `256px` | Local CSS<br>`width` |
| `--mp-message-wrapper-margin-bottom` | Public | `5%` | Local CSS<br>`bottom` |
| `--mp-message-wrapper-margin-top` | Public | `5%` | Local CSS<br>`top` |
| `--mp-message-z-index` | Public | `2000` | Local CSS<br>`z-index` |

</div>

## nav-menu

Source: `src/nav-menu/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-nav-menu-active-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-nav-menu-arrow-size` | Public | `6px` | Local CSS<br>`height`, `width` |
| `--mp-nav-menu-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background` |
| `--mp-nav-menu-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-top` |
| `--mp-nav-menu-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-nav-menu-disabled-color` | Public | `var(--mp-color-text-disabled)` | Local CSS<br>`color` |
| `--mp-nav-menu-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-nav-menu-gap` | Public | `8px` | Local CSS<br>`gap` |
| `--mp-nav-menu-height` | Public | `48px` | Local CSS<br>`inset`, `min-height` |
| `--mp-nav-menu-padding` | Public | `12px 16px` | Local CSS<br>`padding` |
| `--mp-nav-menu-panel-padding` | Public | `12px` | Local CSS<br>`padding`, `padding-bottom` |
| `--mp-nav-menu-size-lg-height` | Public | `56px` | Local CSS<br>`inset`, `min-height` |
| `--mp-nav-menu-size-sm-height` | Public | `40px` | Local CSS<br>`inset`, `min-height` |
| `--mp-nav-menu-size-xl-height` | Public | `64px` | Local CSS<br>`inset`, `min-height` |
| `--mp-nav-menu-size-xs-height` | Public | `32px` | Local CSS<br>`inset`, `min-height` |
| `--mp-nav-menu-transition-duration` | Public | `200ms` | Local CSS<br>`transition` |

</div>

## notice-bar

Source: `src/notice-bar/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-notice-bar-accent-danger-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`border-color`, `color` |
| `--mp-notice-bar-accent-info-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`border-color`, `color` |
| `--mp-notice-bar-accent-success-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`border-color`, `color` |
| `--mp-notice-bar-accent-warning-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`border-color`, `color` |
| `--mp-notice-bar-border-width` | Public | `1px` | Local CSS<br>`border` |
| `--mp-notice-bar-close-margin` | Public | `0 0 0 8px` | Local CSS<br>`margin` |
| `--mp-notice-bar-close-margin-rtl` | Public | `0 8px 0 0` | Local CSS<br>`margin` |
| `--mp-notice-bar-danger-background-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background` |
| `--mp-notice-bar-danger-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-notice-bar-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-notice-bar-height` | Public | `40px` | Local CSS<br>`min-height` |
| `--mp-notice-bar-icon-margin` | Public | `0 8px 0 0` | Local CSS<br>`margin` |
| `--mp-notice-bar-icon-margin-rtl` | Public | `0 0 0 8px` | Local CSS<br>`margin` |
| `--mp-notice-bar-icon-size` | Public | `18px` | Local CSS<br>`font-size` |
| `--mp-notice-bar-info-background-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background` |
| `--mp-notice-bar-info-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-notice-bar-padding` | Public | `0 12px` | Local CSS<br>`padding` |
| `--mp-notice-bar-success-background-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background` |
| `--mp-notice-bar-success-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-notice-bar-tonal-danger-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-danger) 12%, transparent)`<br>`color-mix(in srgb, var(--mp-sys-color-status-danger) 18%, transparent)` (`:root[maple-theme='dark']`) | Local CSS<br>`background` |
| `--mp-notice-bar-tonal-info-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-info) 12%, transparent)`<br>`color-mix(in srgb, var(--mp-sys-color-status-info) 18%, transparent)` (`:root[maple-theme='dark']`) | Local CSS<br>`background` |
| `--mp-notice-bar-tonal-success-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-success) 12%, transparent)`<br>`color-mix(in srgb, var(--mp-sys-color-status-success) 18%, transparent)` (`:root[maple-theme='dark']`) | Local CSS<br>`background` |
| `--mp-notice-bar-tonal-warning-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-warning) 12%, transparent)`<br>`color-mix(in srgb, var(--mp-sys-color-status-warning) 18%, transparent)` (`:root[maple-theme='dark']`) | Local CSS<br>`background` |
| `--mp-notice-bar-warning-background-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background` |
| `--mp-notice-bar-warning-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |

</div>

## number-keyboard

Source: `src/number-keyboard/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-number-keyboard-background-color` | Public | `var(--mp-color-bg-1)` | Local CSS<br>`background` |
| `--mp-number-keyboard-close-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-number-keyboard-close-font-size` | Public | `var(--mp-font-size-lg, 16px)` | Local CSS<br>`font-size` |
| `--mp-number-keyboard-delete-icon-size` | Public | `22px` | Local CSS<br>`font-size` |
| `--mp-number-keyboard-header-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-number-keyboard-header-font-size` | Public | `var(--mp-font-size-md, 14px)` | Local CSS<br>`font-size` |
| `--mp-number-keyboard-header-height` | Public | `34px` | Local CSS<br>`height` |
| `--mp-number-keyboard-key-active-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-number-keyboard-key-background-color` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`background` |
| `--mp-number-keyboard-key-border-color` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-number-keyboard-key-border-radius` | Public | `var(--mp-sys-radius-sm)` | Local CSS<br>`border-radius` |
| `--mp-number-keyboard-key-border-width` | Public | `var(--mp-sys-border-width)` | Local CSS<br>`border` |
| `--mp-number-keyboard-key-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-number-keyboard-key-font-size` | Public | `22px` | Local CSS<br>`font-size` |
| `--mp-number-keyboard-key-gap` | Public | `6px` | Local CSS<br>`gap` |
| `--mp-number-keyboard-key-height` | Public | `48px` | Local CSS<br>`height`, `min-height` |
| `--mp-number-keyboard-padding` | Public | `6px` | Local CSS<br>`padding` |
| `--mp-number-keyboard-sidebar-width` | Public | `25%` | Local CSS<br>`width` |

</div>

## overlay

Source: `src/overlay/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-overlay-animation-duration` | Public | `var(--mp-sys-motion-duration-slow)` | Local CSS<br>`transition` |
| `--mp-overlay-background-color` | Public | `var(--mp-sys-color-scrim)` | Local CSS<br>`background`, `background-color` |
| `--mp-overlay-content-z-index` | Public | `var(--mp-sys-layer-raised)` | Local CSS<br>`z-index` |

</div>

## page-header

Source: `src/page-header/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-page-header-back-color` | Public | `var(--mp-color-text-2)` | Local CSS<br>`color` |
| `--mp-page-header-back-hover-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background` |
| `--mp-page-header-back-hover-size` | Public | `30px` | Local CSS<br>`height`, `width` |
| `--mp-page-header-back-size` | Public | `22px` | Local CSS<br>`font-size` |
| `--mp-page-header-content-margin-top` | Public | `16px` | Local CSS<br>`margin-top` |
| `--mp-page-header-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-page-header-footer-margin-top` | Public | `16px` | Local CSS<br>`margin-top` |
| `--mp-page-header-item-gap` | Public | `12px` | Local CSS<br>`margin-inline-start` |
| `--mp-page-header-row-gap` | Public | `12px` | Local CSS<br>`margin-bottom` |
| `--mp-page-header-subtitle-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-page-header-title-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-page-header-title-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-page-header-title-font-weight` | Public | `600` | Local CSS<br>`font-weight` |

</div>

## pagination

Source: `src/pagination/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-pagination-active-background-color` | Public | `var(--mp-sys-color-state-selected)` | Local CSS<br>`background` |
| `--mp-pagination-active-color` | Public | `var(--mp-sys-color-content-accent)` | Local CSS<br>`color` |
| `--mp-pagination-disabled-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background` |
| `--mp-pagination-disabled-color` | Public | `var(--mp-color-text-disabled)` | Local CSS<br>`color` |
| `--mp-pagination-focus-color` | Public | `var(--mp-sys-color-accent)` | Needs review; do not depend on it |
| `--mp-pagination-focus-offset` | Public | `1px` | Needs review; do not depend on it |
| `--mp-pagination-focus-space` | Public | `3px` | Local CSS<br>`padding` |
| `--mp-pagination-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-pagination-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-pagination-gap` | Public | `var(--mp-sys-space-5)` | Local CSS<br>`gap` |
| `--mp-pagination-hover-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background` |
| `--mp-pagination-icon-size` | Public | `16px` | Local CSS<br>`height`, `width` |
| `--mp-pagination-input-width` | Public | `32px` | Local CSS<br>`width` |
| `--mp-pagination-item-background-color` | Public | `transparent` | Local CSS<br>`background` |
| `--mp-pagination-item-border-color` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-pagination-item-border-radius` | Public | `var(--mp-sys-control-radius)` | Local CSS<br>`border-radius` |
| `--mp-pagination-item-border-width` | Public | `var(--mp-sys-control-border-width)` | Local CSS<br>`border` |
| `--mp-pagination-item-gap` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`gap`, `padding-inline-start` |
| `--mp-pagination-item-padding` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-pagination-select-width` | Public | `max-content` | Local CSS<br>`width` |
| `--mp-pagination-size-lg` | Public | `44px` | Local CSS<br>`height`, `min-height`, `min-width` |
| `--mp-pagination-size-md` | Public | `36px` | Local CSS<br>`height`, `min-height`, `min-width` |
| `--mp-pagination-size-sm` | Public | `28px` | Local CSS<br>`height`, `min-height`, `min-width` |
| `--mp-pagination-size-xl` | Public | `52px` | Local CSS<br>`height`, `min-height`, `min-width` |
| `--mp-pagination-size-xs` | Public | `24px` | Local CSS<br>`height`, `min-height`, `min-width` |
| `--mp-pagination-text-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-pagination-touch-size` | Public | `44px` | Local CSS<br>`min-height` |

</div>

## paper

Source: `src/paper/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-paper-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background` |
| `--mp-paper-border-color` | Public | `var(--mp-sys-surface-card-border-color)` | Local CSS<br>`border` |
| `--mp-paper-border-radius` | Public | `var(--mp-sys-surface-card-radius)` | Local CSS<br>`border-radius` |
| `--mp-paper-border-width` | Public | `var(--mp-sys-surface-card-border-width)` | Local CSS<br>`border` |
| `--mp-paper-box-shadow` | Public | `var(--mp-sys-surface-card-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-paper-transition-duration` | Public | `var(--mp-sys-motion-duration-slow)` | Local CSS<br>`transition` |

</div>

## people-select

Source: `src/people-select/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-people-select-avatar-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-people-select-avatar-size` | Public | `24px` | Local CSS<br>`height`, `width` |
| `--mp-people-select-content-gap` | Public | `8px` | Local CSS<br>`gap` |

</div>

## picker

Source: `src/picker/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-picker-background-color` | Public | `var(--mp-color-body)` | Local CSS<br>`background`, `background-image` |
| `--mp-picker-mask-background-image` | Public | `linear-gradient(180deg, color-mix(in srgb, var(--mp-picker-background-color) 90%, transparent), color-mix(in srgb, var(--mp-picker-background-color) 40%, transparent)), linear-gradient(0deg, color-mix(in srgb, var(--mp-picker-background-color) 90%, transparent), color-mix(in srgb, var(--mp-picker-background-color) 40%, transparent))` | Local CSS<br>`background-image` |
| `--mp-picker-option-active-text-color` | Public | `var(--mp-picker-option-text-color)` | Local CSS<br>`color` |
| `--mp-picker-option-check-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-picker-option-check-right` | Public | `12px` | Local CSS<br>`inset-inline-end` |
| `--mp-picker-option-check-size` | Public | `18px` | Local CSS<br>`font-size` |
| `--mp-picker-option-disabled-opacity` | Public | `0.5` | Local CSS<br>`opacity` |
| `--mp-picker-option-disabled-text-color` | Public | `var(--mp-color-text-disabled)` | Local CSS<br>`color` |
| `--mp-picker-option-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-picker-option-padding-horizontal` | Public | `28px` | Local CSS<br>`padding` |
| `--mp-picker-option-text-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-picker-picked-border` | Public | `1px solid var(--mp-color-border-2)` | Local CSS<br>`border-bottom`, `border-top` |
| `--mp-picker-scroll-easing` | Public | `cubic-bezier(0.23, 1, 0.68, 1)` | Local CSS<br>`transition-timing-function` |
| `--mp-picker-title-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-picker-title-text-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-picker-toolbar-height` | Public | `44px` | Local CSS<br>`height` |
| `--mp-picker-toolbar-padding` | Public | `0 4px` | Local CSS<br>`padding` |
| `--mp-picker-transition-duration` | Public | `250ms` | Local CSS<br>`transition` |

</div>

## popover

Source: `src/popover/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-popover-animation-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-popover-arrow-z-index` | Public | `1` | Local CSS<br>`z-index` |
| `--mp-popover-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-popover-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-popover-border-color` | Public | `var(--mp-sys-popup-border-color)` | Local CSS<br>`border` |
| `--mp-popover-border-radius` | Public | `var(--mp-sys-popup-radius)` | Local CSS<br>`border-radius` |
| `--mp-popover-border-width` | Public | `var(--mp-sys-popup-border-width)` | Local CSS<br>`border` |
| `--mp-popover-box-shadow` | Public | `var(--mp-sys-popup-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-popover-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-popover-line-height` | Public | `var(--mp-line-height)` | Local CSS<br>`line-height` |
| `--mp-popover-padding-horizontal` | Public | `var(--mp-sys-space-7)` | Local CSS<br>`padding` |
| `--mp-popover-padding-vertical` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`padding` |
| `--mp-popover-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-popover-title-content-gap` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`margin-top` |
| `--mp-popover-title-font-size` | Public | `var(--mp-sys-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-popover-title-font-weight` | Public | `var(--mp-sys-font-weight-medium)` | Local CSS<br>`font-weight` |
| `--mp-popover-title-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |

</div>

## popup

Source: `src/popup/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-popup-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-popup-border-color` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-popup-border-radius` | Public | `0px` | Local CSS<br>`border-radius` |
| `--mp-popup-border-width` | Public | `var(--mp-sys-popup-border-width)` | Local CSS<br>`border` |
| `--mp-popup-box-shadow` | Public | `none` | Local CSS<br>`box-shadow` |
| `--mp-popup-content-background-color` | Public | `var(--mp-sys-color-surface-raised)` | Local CSS<br>`background-color` |
| `--mp-popup-content-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-popup-overlay-background-color` | Public | `var(--mp-sys-color-scrim)` | Local CSS<br>`background-color` |
| `--mp-popup-transition-duration` | Public | `250ms` | Local CSS<br>`transition` |
| `--mp-popup-transition-timing-function` | Public | `ease` | Local CSS<br>`transition` |

</div>

## progress

Source: `src/progress/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-progress-animation-duration` | Public | `1.5s` | Local CSS<br>`animation`, `animation-delay` |
| `--mp-progress-danger-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-progress-default-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-progress-font-size` | Public | `var(--mp-sys-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-progress-info-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-progress-line-border-radius` | Public | `9999px` | Local CSS<br>`border-radius` |
| `--mp-progress-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-progress-secondary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-progress-steps-gap` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`gap` |
| `--mp-progress-success-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-progress-tertiary-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`color` |
| `--mp-progress-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-progress-text-gap` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`gap` |
| `--mp-progress-track-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background`, `stroke` |
| `--mp-progress-transition-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-progress-warning-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |

</div>

## progress-group

Source: `src/progress-group/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-progress-group-border-radius` | Public | `9999px` | Local CSS<br>`border-radius`, `clip-path` |
| `--mp-progress-group-dot-size` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`height`, `width` |
| `--mp-progress-group-font-size` | Public | `var(--mp-sys-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-progress-group-gap` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`gap` |
| `--mp-progress-group-item-gap` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`gap` |
| `--mp-progress-group-muted-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-progress-group-size-lg-thickness` | Public | `12px` | Local CSS<br>`height`, `width` |
| `--mp-progress-group-size-md-thickness` | Public | `8px` | Local CSS<br>`height`, `width` |
| `--mp-progress-group-size-sm-thickness` | Public | `4px` | Local CSS<br>`height`, `width` |
| `--mp-progress-group-size-xl-thickness` | Public | `16px` | Local CSS<br>`height`, `width` |
| `--mp-progress-group-size-xs-thickness` | Public | `2px` | Local CSS<br>`height`, `width` |
| `--mp-progress-group-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-progress-group-text-font-weight` | Public | `var(--mp-sys-font-weight-medium)` | Local CSS<br>`font-weight` |
| `--mp-progress-group-tooltip-background-color` | Public | `var(--mp-sys-color-surface-tooltip)` | Local CSS<br>`background` |
| `--mp-progress-group-tooltip-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-progress-group-tooltip-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-progress-group-tooltip-duration` | Public | `var(--mp-sys-motion-duration-fast)` | Local CSS<br>`animation` |
| `--mp-progress-group-tooltip-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-progress-group-tooltip-line-height` | Public | `1.4` | Local CSS<br>`line-height` |
| `--mp-progress-group-tooltip-max-width` | Public | `240px` | Local CSS<br>`max-width` |
| `--mp-progress-group-tooltip-offset` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`bottom`, `height`, `inset-inline-start`, `width` |
| `--mp-progress-group-tooltip-padding` | Public | `5px var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-progress-group-track-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background`, `stroke` |
| `--mp-progress-group-transition-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`animation`, `transition` |

</div>

## pull-refresh

Source: `src/pull-refresh/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-pull-refresh-background-color` | Public | `#fff` | Local CSS<br>`background-color` |
| `--mp-pull-refresh-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-pull-refresh-icon-size` | Public | `25px` | Local CSS<br>`font-size` |
| `--mp-pull-refresh-size` | Public | `40px` | Local CSS<br>`height`, `width` |
| `--mp-pull-refresh-success-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |

</div>

## radio

Source: `src/radio/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-radio-action-padding` | Public | `6px` | Local CSS<br>`padding` |
| `--mp-radio-animation-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-radio-control-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background` |
| `--mp-radio-control-border-width` | Public | `2px` | Local CSS<br>`border` |
| `--mp-radio-control-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-color`, `color` |
| `--mp-radio-control-color-checked` | Public | `var(--mp-sys-color-accent)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-control-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-radio-control-color-error` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`border-color`, `box-shadow`, `color` |
| `--mp-radio-control-size` | Public | `24px` | Local CSS<br>`font-size`, `height`, `width` |
| `--mp-radio-group-gap` | Public | `0` | Local CSS<br>`gap` |
| `--mp-radio-label-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-radio-label-gap` | Public | `0` | Local CSS<br>`margin-inline-start` |
| `--mp-radio-label-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-radio-label-text-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-radio-outline-border-radius` | Public | `var(--mp-sys-control-radius)` | Local CSS<br>`border-bottom-left-radius`, `border-bottom-right-radius`, `border-end-end-radius`, `border-end-start-radius`, `border-radius`, `border-start-end-radius`, `border-start-start-radius`, `border-top-left-radius`, `border-top-right-radius` |
| `--mp-radio-segment-border-radius` | Public | `var(--mp-sys-control-radius)` | Local CSS<br>`border-radius` |
| `--mp-radio-status-danger-background-color` | Public | `var(--mp-radio-status-danger-color)` | Local CSS<br>`background` |
| `--mp-radio-status-danger-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-status-danger-text-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`color` |
| `--mp-radio-status-default-background-color` | Public | `var(--mp-radio-status-default-color)` | Local CSS<br>`background` |
| `--mp-radio-status-default-color` | Public | `var(--mp-sys-color-status-default)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-status-default-text-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-radio-status-info-background-color` | Public | `var(--mp-radio-status-info-color)` | Local CSS<br>`background` |
| `--mp-radio-status-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-status-info-text-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`color` |
| `--mp-radio-status-primary-background-color` | Public | `var(--mp-radio-status-primary-color)` | Local CSS<br>`background` |
| `--mp-radio-status-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-status-primary-text-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-radio-status-secondary-background-color` | Public | `var(--mp-radio-status-secondary-color)` | Local CSS<br>`background` |
| `--mp-radio-status-secondary-color` | Public | `var(--mp-sys-color-status-secondary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-status-secondary-text-color` | Public | `var(--mp-sys-color-content-on-secondary)` | Local CSS<br>`color` |
| `--mp-radio-status-success-background-color` | Public | `var(--mp-radio-status-success-color)` | Local CSS<br>`background` |
| `--mp-radio-status-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-status-success-text-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`color` |
| `--mp-radio-status-tertiary-background-color` | Public | `var(--mp-radio-status-tertiary-color)` | Local CSS<br>`background` |
| `--mp-radio-status-tertiary-color` | Public | `var(--mp-sys-color-status-tertiary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-status-tertiary-text-color` | Public | `var(--mp-sys-color-content-on-tertiary)` | Local CSS<br>`color` |
| `--mp-radio-status-warning-background-color` | Public | `var(--mp-radio-status-warning-color)` | Local CSS<br>`background` |
| `--mp-radio-status-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-radio-status-warning-text-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`color` |

</div>

## rate

Source: `src/rate/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-rate-action-padding` | Public | `4px` | Local CSS<br>`padding` |
| `--mp-rate-active-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-rate-active-scale` | Public | `1.2` | Local CSS<br>`transform` |
| `--mp-rate-disabled-color` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-rate-empty-color` | Public | `var(--mp-color-text)` | Local CSS<br>`color` |
| `--mp-rate-error-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-rate-focus-color` | Public | `var(--mp-sys-color-action-primary)` | Needs review; do not depend on it |
| `--mp-rate-focus-offset` | Public | `2px` | Needs review; do not depend on it |
| `--mp-rate-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-rate-gap` | Public | `0px` | Local CSS<br>`margin-inline-end` |
| `--mp-rate-min-height` | Public | `0px` | Local CSS<br>`min-height` |
| `--mp-rate-scale-duration` | Public | `250ms` | Local CSS<br>`animation` |
| `--mp-rate-size` | Public | `24px` | Local CSS<br>`font-size` |
| `--mp-rate-status-danger-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`color` |
| `--mp-rate-status-default-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-rate-status-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`color` |
| `--mp-rate-status-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-rate-status-secondary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-rate-status-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`color` |
| `--mp-rate-status-tertiary-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`color` |
| `--mp-rate-status-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`color` |
| `--mp-rate-transition-duration` | Public | `250ms` | Local CSS<br>`transition` |
| `--mp-rate-transition-timing-function` | Public | `ease` | Local CSS<br>`animation`, `transition` |

</div>

## result

Source: `src/result/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-result-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background-color` |
| `--mp-result-border-radius` | Public | `3px` | Local CSS<br>`border-radius` |
| `--mp-result-content-margin` | Public | `20px 0 0` | Local CSS<br>`margin` |
| `--mp-result-danger-border-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-danger) 30%, transparent)` | Local CSS<br>`border-color` |
| `--mp-result-danger-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`fill` |
| `--mp-result-empty-border-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-tertiary) 24%, transparent)` | Local CSS<br>`border-color` |
| `--mp-result-empty-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`fill` |
| `--mp-result-extra-margin` | Public | `20px 0 0` | Local CSS<br>`margin` |
| `--mp-result-image-size` | Public | `80px` | Local CSS<br>`border`, `height`, `width` |
| `--mp-result-info-border-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-info) 30%, transparent)` | Local CSS<br>`border-color` |
| `--mp-result-info-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`fill` |
| `--mp-result-padding` | Public | `24px` | Local CSS<br>`padding` |
| `--mp-result-question-border-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-secondary) 24%, transparent)` | Local CSS<br>`border-color` |
| `--mp-result-question-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`fill` |
| `--mp-result-subtitle-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-result-subtitle-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-result-subtitle-line-height` | Public | `1.6` | Local CSS<br>`line-height` |
| `--mp-result-subtitle-margin` | Public | `10px 0 0` | Local CSS<br>`margin` |
| `--mp-result-success-border-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-success) 30%, transparent)` | Local CSS<br>`border-color` |
| `--mp-result-success-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`fill` |
| `--mp-result-title-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-result-title-font-size` | Public | `32px` | Local CSS<br>`font-size` |
| `--mp-result-title-font-weight` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-result-title-margin` | Public | `15px 0 0` | Local CSS<br>`margin` |
| `--mp-result-warning-border-color` | Public | `color-mix(in srgb, var(--mp-sys-color-status-warning) 30%, transparent)` | Local CSS<br>`border-color` |
| `--mp-result-warning-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`fill` |

</div>

## ripple

Source: `src/ripple/style/token.less`

expand-duration / fade-duration reach transform / opacity transitions; runtime also reads their resolved duration/delay from the actual wave to avoid premature fading/removal. The two 250ms minimum lifecycle policies are not CSS tokens. See the design guide for sampling boundaries and cleanup ownership. This indirect timing consumption is not a literal var() runtime reference.

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-ripple-color` | Public | `currentColor` | Local CSS<br>`background-color` |
| `--mp-ripple-cubic-bezier` | Public | `cubic-bezier(0.68, 0.01, 0.62, 0.6)` | Local CSS<br>`transition` |
| `--mp-ripple-expand-duration` | Public | `200ms` | Local CSS<br>`transition` |
| `--mp-ripple-fade-duration` | Public | `140ms` | Local CSS<br>`transition` |

</div>

## safe-area

Source: `src/safe-area/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-safe-area-bottom` | Public | `env(safe-area-inset-bottom, 0px)` | Local CSS<br>`margin-bottom`, `padding-bottom` |
| `--mp-safe-area-left` | Public | `env(safe-area-inset-left, 0px)` | Local CSS<br>`inset-inline-end`, `margin-left`, `padding-left`, `width` |
| `--mp-safe-area-right` | Public | `env(safe-area-inset-right, 0px)` | Local CSS<br>`inset-inline-end`, `margin-right`, `padding-right`, `width` |
| `--mp-safe-area-top` | Public | `env(safe-area-inset-top, 0px)` | Local CSS<br>`margin-top`, `padding-top` |

</div>

## search

Source: `src/search/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-search-action-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-search-action-spacing-inline-start` | Public | `16px` | Local CSS<br>`margin-inline-start` |
| `--mp-search-action-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-search-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background` |
| `--mp-search-field-background-color` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background` |
| `--mp-search-field-border-radius` | Public | `var(--mp-sys-radius-pill)` | Local CSS<br>`border-radius` |
| `--mp-search-field-size-min-height` | Public | `36px` | Local CSS<br>`line-height`, `min-height` |
| `--mp-search-field-spacing-padding` | Public | `0 12px` | Local CSS<br>`padding` |
| `--mp-search-history-item-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-bottom` |
| `--mp-search-history-item-size-min-height` | Public | `44px` | Local CSS<br>`min-height` |
| `--mp-search-history-item-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-search-history-spacing-padding` | Public | `8px 16px 24px` | Local CSS<br>`padding` |
| `--mp-search-icon-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-search-icon-spacing` | Public | `8px` | Local CSS<br>`margin-inline-end` |
| `--mp-search-label-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-search-label-spacing-inline-end` | Public | `10px` | Local CSS<br>`margin-inline-end` |
| `--mp-search-label-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-search-opacity-disabled` | Public | `0.6` | Local CSS<br>`opacity` |
| `--mp-search-select-icon-size` | Public | `18px` | Local CSS<br>`font-size` |
| `--mp-search-select-icon-spacing` | Public | `2px` | Local CSS<br>`margin-inline-start` |
| `--mp-search-select-size-max-width` | Public | `120px` | Local CSS<br>`max-width` |
| `--mp-search-select-size-min-width` | Public | `96px` | Local CSS<br>`min-width` |
| `--mp-search-size-icon` | Public | `20px` | Local CSS<br>`font-size` |
| `--mp-search-size-min-height` | Public | `48px` | Local CSS<br>`min-height` |
| `--mp-search-spacing-padding` | Public | `8px 16px` | Local CSS<br>`padding` |

</div>

## section

Source: `src/section/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-section-accent-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background`, `background-color`, `border`, `border-inline-start` |
| `--mp-section-after-gap` | Public | `24px` | Local CSS<br>`margin-block`, `padding-block-start` |
| `--mp-section-before-gap` | Public | `32px` | Local CSS<br>`padding-block-start` |
| `--mp-section-card-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background-color` |
| `--mp-section-card-border-radius` | Public | `var(--mp-sys-surface-card-radius)` | Local CSS<br>`border-radius` |
| `--mp-section-card-box-shadow` | Public | `var(--mp-sys-surface-card-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-section-card-padding` | Public | `16px` | Local CSS<br>`padding`, `padding-bottom` |
| `--mp-section-content-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-section-description-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-section-description-gap` | Public | `4px` | Local CSS<br>`margin-block-start` |
| `--mp-section-description-line-height` | Public | `20px` | Local CSS<br>`line-height` |
| `--mp-section-description-size` | Public | `13px` | Local CSS<br>`font-size` |
| `--mp-section-divider-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-block-start` |
| `--mp-section-divider-width` | Public | `var(--mp-sys-surface-card-border-width)` | Local CSS<br>`border`, `border-block-start`, `border-radius` |
| `--mp-section-header-gap` | Public | `16px` | Local CSS<br>`margin-block-start` |
| `--mp-section-heading-gap` | Public | `16px` | Local CSS<br>`margin-inline-start` |
| `--mp-section-heading-size-step` | Public | `1px` | Local CSS<br>`font-size`, `line-height` |
| `--mp-section-marker-border-radius` | Public | `2px` | Local CSS<br>`border-radius` |
| `--mp-section-marker-gap` | Public | `12px` | Local CSS<br>`padding-inline-start`, `row-gap` |
| `--mp-section-marker-height` | Public | `calc(100% - 1lh + 1em)` | Local CSS<br>`height` |
| `--mp-section-marker-width` | Public | `3px` | Local CSS<br>`border-inline-start`, `padding-inline-start`, `width` |
| `--mp-section-outline-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border` |
| `--mp-section-size-lg-card-padding` | Public | `20px` | Local CSS<br>`padding`, `padding-bottom` |
| `--mp-section-size-lg-header-gap` | Public | `20px` | Local CSS<br>`margin-block-start` |
| `--mp-section-size-lg-marker-height` | Public | `calc(100% - 1lh + 1em)` | Local CSS<br>`height` |
| `--mp-section-size-lg-title-line-height` | Public | `28px` | Local CSS<br>`line-height` |
| `--mp-section-size-lg-title-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-section-size-sm-card-padding` | Public | `12px` | Local CSS<br>`padding`, `padding-bottom` |
| `--mp-section-size-sm-header-gap` | Public | `12px` | Local CSS<br>`margin-block-start` |
| `--mp-section-size-sm-marker-height` | Public | `calc(100% - 1lh + 1em)` | Local CSS<br>`height` |
| `--mp-section-size-sm-title-line-height` | Public | `20px` | Local CSS<br>`line-height` |
| `--mp-section-size-sm-title-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-section-size-xl-card-padding` | Public | `24px` | Local CSS<br>`padding`, `padding-bottom` |
| `--mp-section-size-xl-header-gap` | Public | `24px` | Local CSS<br>`margin-block-start` |
| `--mp-section-size-xl-marker-height` | Public | `calc(100% - 1lh + 1em)` | Local CSS<br>`height` |
| `--mp-section-size-xl-title-line-height` | Public | `32px` | Local CSS<br>`line-height` |
| `--mp-section-size-xl-title-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-section-size-xs-card-padding` | Public | `8px` | Local CSS<br>`padding`, `padding-bottom` |
| `--mp-section-size-xs-header-gap` | Public | `8px` | Local CSS<br>`margin-block-start` |
| `--mp-section-size-xs-marker-height` | Public | `calc(100% - 1lh + 1em)` | Local CSS<br>`height` |
| `--mp-section-size-xs-title-line-height` | Public | `18px` | Local CSS<br>`line-height` |
| `--mp-section-size-xs-title-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-section-title-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-section-title-line-height` | Public | `24px` | Local CSS<br>`line-height` |
| `--mp-section-title-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-section-title-weight` | Public | `600` | Local CSS<br>`font-weight` |
| `--mp-section-tonal-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-surface-muted) 60%, var(--mp-section-card-background-color))` | Local CSS<br>`background-color` |

</div>

## select

Source: `src/select/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-select-popup-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-select-popup-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-select-popup-border-color` | Public | `var(--mp-sys-popup-border-color)` | Local CSS<br>`border`, `border-bottom`, `border-top` |
| `--mp-select-popup-border-radius` | Public | `var(--mp-sys-popup-radius)` | Local CSS<br>`border-radius` |
| `--mp-select-popup-border-width` | Public | `var(--mp-sys-popup-border-width)` | Local CSS<br>`border` |
| `--mp-select-popup-box-shadow` | Public | `var(--mp-sys-popup-shadow)` | Local CSS<br>`box-shadow` |
| `--mp-select-popup-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-select-popup-group-title-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-select-popup-group-title-height` | Public | `20px` | Local CSS<br>`line-height` |
| `--mp-select-popup-group-title-padding-horizontal` | Public | `var(--mp-select-popup-option-padding-horizontal)` | Local CSS<br>`padding` |
| `--mp-select-popup-group-title-padding-top` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`margin-top` |
| `--mp-select-popup-group-title-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-select-popup-loading-min-height` | Public | `50px` | Local CSS<br>`min-height` |
| `--mp-select-popup-max-height` | Public | `200px` | Local CSS<br>`max-height` |
| `--mp-select-popup-option-background-color` | Public | `transparent` | Local CSS<br>`background-color` |
| `--mp-select-popup-option-background-color-disabled` | Public | `transparent` | Local CSS<br>`background-color` |
| `--mp-select-popup-option-background-color-hover` | Public | `var(--mp-sys-option-background-hover)` | Local CSS<br>`background-color` |
| `--mp-select-popup-option-background-color-selected` | Public | `var(--mp-sys-option-background-selected)` | Local CSS<br>`background`, `background-color` |
| `--mp-select-popup-option-background-color-selected-hover` | Public | `var(--mp-sys-option-background-selected)` | Local CSS<br>`background`, `background-color` |
| `--mp-select-popup-option-border-radius` | Public | `var(--mp-sys-option-radius)` | Local CSS<br>`border-radius` |
| `--mp-select-popup-option-check-color` | Public | `var(--mp-sys-color-content-accent)` | Local CSS<br>`color` |
| `--mp-select-popup-option-check-gap` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`margin-inline-start` |
| `--mp-select-popup-option-check-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`height`, `width` |
| `--mp-select-popup-option-font-weight-selected` | Public | `var(--mp-sys-font-weight-medium)` | Local CSS<br>`font-weight` |
| `--mp-select-popup-option-height` | Public | `36px` | Local CSS<br>`line-height` |
| `--mp-select-popup-option-icon-margin-right` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`margin-inline-end` |
| `--mp-select-popup-option-padding-horizontal` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`padding`, `padding-inline` |
| `--mp-select-popup-option-suffix-icon-margin-left` | Public | `var(--mp-sys-space-5)` | Local CSS<br>`margin-inline-start` |
| `--mp-select-popup-option-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-select-popup-option-text-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-select-popup-option-text-color-hover` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-select-popup-option-text-color-selected` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-select-popup-padding-horizontal` | Public | `0` | Local CSS<br>`padding-inline` |
| `--mp-select-popup-padding-vertical` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`padding`, `padding-block`, `padding-block-end`, `padding-block-start` |

</div>

## signature

Source: `src/signature/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-signature-background-color` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`background` |
| `--mp-signature-border-color` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-signature-border-radius` | Public | `4px` | Local CSS<br>`border-radius` |
| `--mp-signature-error-color` | Public | `var(--mp-sys-color-status-danger)` | Needs review; do not depend on it |
| `--mp-signature-height` | Public | `200px` | Local CSS<br>`height` |
| `--mp-signature-status-danger-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background`, `border-color` |
| `--mp-signature-status-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background`, `border-color` |
| `--mp-signature-status-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background`, `border-color` |
| `--mp-signature-status-secondary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background`, `border-color` |
| `--mp-signature-status-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background`, `border-color` |
| `--mp-signature-status-tertiary-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`background`, `border-color` |
| `--mp-signature-status-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background`, `border-color` |
| `--mp-signature-stroke-color` | Public | `#333` | Local CSS<br>`color` |

</div>

## skeleton

Source: `src/skeleton/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-skeleton-animation-background-color` | Public | `linear-gradient(90deg, transparent, var(--mp-sys-color-surface-default), transparent)` | Local CSS<br>`background` |
| `--mp-skeleton-animation-duration` | Public | `1s` | Local CSS<br>`animation` |
| `--mp-skeleton-avatar-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background-color` |
| `--mp-skeleton-avatar-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-skeleton-avatar-margin-right` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`margin-inline-end` |
| `--mp-skeleton-avatar-size` | Public | `34px` | Local CSS<br>`height`, `width` |
| `--mp-skeleton-card-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background-color` |
| `--mp-skeleton-card-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-skeleton-card-height` | Public | `160px` | Local CSS<br>`height` |
| `--mp-skeleton-card-margin-bottom` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`margin-bottom` |
| `--mp-skeleton-content-padding` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`padding` |
| `--mp-skeleton-row-border-radius` | Public | `10px` | Local CSS<br>`border-radius` |
| `--mp-skeleton-row-height` | Public | `12px` | Local CSS<br>`height` |
| `--mp-skeleton-row-margin-top` | Public | `10px` | Local CSS<br>`margin-top` |
| `--mp-skeleton-shape-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-skeleton-shape-size-lg` | Public | `60px` | Local CSS<br>`height`, `width` |
| `--mp-skeleton-shape-size-md` | Public | `48px` | Local CSS<br>`height`, `width` |
| `--mp-skeleton-shape-size-sm` | Public | `36px` | Local CSS<br>`height`, `width` |
| `--mp-skeleton-title-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background-color` |
| `--mp-skeleton-title-border-radius` | Public | `10px` | Local CSS<br>`border-radius` |
| `--mp-skeleton-title-width` | Public | `50%` | Local CSS<br>`width` |
| `--mp-skeleton-transition-duration` | Public | `var(--mp-sys-motion-duration-slow)` | Local CSS<br>`transition` |

</div>

## slider

Source: `src/slider/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-slider-active-color` | Public | `var(--mp-sys-color-accent)` | Local CSS<br>`background` |
| `--mp-slider-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-slider-control-height` | Public | `var(--mp-sys-control-height-md)` | Local CSS<br>`height`, `min-height`, `padding-bottom`, `padding-inline-end`, `width` |
| `--mp-slider-disabled-color` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-error-color` | Public | `var(--mp-sys-color-content-danger)` | Needs review; do not depend on it |
| `--mp-slider-font-size` | Public | `var(--mp-sys-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-slider-gap` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`bottom`, `gap`, `left`, `padding` |
| `--mp-slider-input-width` | Public | `80px` | Local CSS<br>`width` |
| `--mp-slider-status-danger-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-status-default-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-status-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-status-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-status-secondary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-status-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-status-tertiary-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-status-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background`, `border-color` |
| `--mp-slider-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-slider-thumb-border-color` | Public | `var(--mp-sys-color-accent)` | Local CSS<br>`border` |
| `--mp-slider-thumb-border-width` | Public | `2px` | Local CSS<br>`border` |
| `--mp-slider-thumb-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background` |
| `--mp-slider-thumb-size` | Public | `16px` | Local CSS<br>`height`, `width` |
| `--mp-slider-tooltip-background-color` | Public | `var(--mp-sys-color-surface-tooltip)` | Local CSS<br>`background` |
| `--mp-slider-tooltip-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-slider-track-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background` |
| `--mp-slider-track-height` | Public | `4px` | Local CSS<br>`height`, `width` |
| `--mp-slider-transition-duration` | Public | `var(--mp-sys-motion-duration-fast)` | Local CSS<br>`transition` |

</div>

## space

Source: `src/space/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-space-size-lg-column-gap` | Public | `var(--mp-sys-space-5)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-lg-row-gap` | Public | `var(--mp-sys-space-6)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-md-column-gap` | Public | `var(--mp-sys-space-4)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-md-row-gap` | Public | `var(--mp-sys-space-5)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-sm-column-gap` | Public | `var(--mp-sys-space-3)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-sm-row-gap` | Public | `var(--mp-sys-space-4)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-xl-column-gap` | Public | `var(--mp-sys-space-6)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-xl-row-gap` | Public | `var(--mp-sys-space-8)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-xs-column-gap` | Public | `var(--mp-sys-space-2)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |
| `--mp-space-size-xs-row-gap` | Public | `var(--mp-sys-space-2)` | Reviewed dynamic runtime<br>`space/Space.tsx: getSize -> gapStyle -> style.gap` |

</div>

## statistic

Source: `src/statistic/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-statistic-decimal-font-size` | Public | `inherit` | Local CSS<br>`font-size` |
| `--mp-statistic-extra-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-statistic-extra-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-statistic-extra-margin-top` | Public | `8px` | Local CSS<br>`margin-top` |
| `--mp-statistic-prefix-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-statistic-prefix-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-statistic-prefix-spacing` | Public | `4px` | Local CSS<br>`margin-inline-end` |
| `--mp-statistic-suffix-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-statistic-suffix-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-statistic-suffix-spacing` | Public | `4px` | Local CSS<br>`margin-inline-start` |
| `--mp-statistic-title-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-statistic-title-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-statistic-title-margin-bottom` | Public | `8px` | Local CSS<br>`margin-bottom` |
| `--mp-statistic-value-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-statistic-value-font-size` | Public | `28px` | Local CSS<br>`font-size` |
| `--mp-statistic-value-font-weight` | Public | `500` | Local CSS<br>`font-weight` |

</div>

## steps

Source: `src/steps/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-steps-arrow-item-background-color-error` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`background-color`, `border-inline-start` |
| `--mp-steps-arrow-item-background-color-finish` | Public | `var(--mp-sys-color-state-selected)` | Local CSS<br>`background-color`, `border-inline-start` |
| `--mp-steps-arrow-item-background-color-process` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color`, `border-inline-start` |
| `--mp-steps-arrow-item-background-color-wait` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background-color`, `border-inline-start` |
| `--mp-steps-arrow-item-description-color-error` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`color` |
| `--mp-steps-arrow-item-description-color-finish` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-arrow-item-description-color-process` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`color` |
| `--mp-steps-arrow-item-description-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-arrow-item-description-margin-top` | Public | `0` | Local CSS<br>`margin-top` |
| `--mp-steps-arrow-item-gap` | Public | `4px` | Local CSS<br>`margin-inline-end` |
| `--mp-steps-arrow-item-title-color-error` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`color` |
| `--mp-steps-arrow-item-title-color-finish` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-steps-arrow-item-title-color-process` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`color` |
| `--mp-steps-arrow-item-title-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-arrow-item-title-font-weight-active` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-steps-arrow-size-md-title-padding-left` | Public | `16px` | Local CSS<br>`padding-inline-start` |
| `--mp-steps-arrow-size-sm-title-padding-left` | Public | `20px` | Local CSS<br>`padding-inline-start` |
| `--mp-steps-changeable-hover-text-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-steps-circle-horizontal-item-description-margin-top` | Public | `2px` | Local CSS<br>`margin-top` |
| `--mp-steps-circle-item-background-color-error` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`background-color` |
| `--mp-steps-circle-item-background-color-finish` | Public | `var(--mp-sys-color-state-selected)` | Local CSS<br>`background-color` |
| `--mp-steps-circle-item-background-color-process` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-steps-circle-item-background-color-wait` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background-color` |
| `--mp-steps-circle-item-border-color-error` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-steps-circle-item-border-color-finish` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-steps-circle-item-border-color-process` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-steps-circle-item-border-color-wait` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-steps-circle-item-description-color-error` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-description-color-finish` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-description-color-process` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-description-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-icon-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-steps-circle-item-icon-gap` | Public | `12px` | Local CSS<br>`inset-inline-start`, `margin-inline-end`, `padding-inline-end` |
| `--mp-steps-circle-item-icon-text-color-error` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-icon-text-color-finish` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-icon-text-color-process` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-icon-text-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-tail-color-error` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`background-color` |
| `--mp-steps-circle-item-tail-color-process` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-steps-circle-item-tail-color-wait` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`background-color` |
| `--mp-steps-circle-item-tail-size` | Public | `1px` | Local CSS<br>`height`, `inset-inline-start`, `top`, `width` |
| `--mp-steps-circle-item-title-color-error` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-title-color-finish` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-title-color-process` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-title-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-circle-item-title-font-weight-active` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-steps-circle-tail-hack-width` | Public | `5000px` | Local CSS<br>`width` |
| `--mp-steps-circle-vertical-item-description-margin-top` | Public | `2px` | Local CSS<br>`margin-top` |
| `--mp-steps-circle-vertical-tail-padding-extra` | Public | `6px` | Local CSS<br>`padding` |
| `--mp-steps-direction-horizontal-description-width` | Public | `140px` | Local CSS<br>`max-width` |
| `--mp-steps-dot-horizontal-item-description-margin-top` | Public | `4px` | Local CSS<br>`margin-top` |
| `--mp-steps-dot-horizontal-item-title-margin-top` | Public | `4px` | Local CSS<br>`margin-top` |
| `--mp-steps-dot-item-background-color-error` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`background-color` |
| `--mp-steps-dot-item-background-color-finish` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-steps-dot-item-background-color-process` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-steps-dot-item-background-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background-color` |
| `--mp-steps-dot-item-border-color-error` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`border-color` |
| `--mp-steps-dot-item-border-color-finish` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`border-color` |
| `--mp-steps-dot-item-border-color-process` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`border-color` |
| `--mp-steps-dot-item-border-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`border-color` |
| `--mp-steps-dot-item-description-color-error` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-dot-item-description-color-finish` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-dot-item-description-color-process` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-dot-item-description-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-dot-item-icon-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-steps-dot-item-icon-gap` | Public | `4px` | Local CSS<br>`inset-inline-start`, `margin-inline-end`, `padding-top` |
| `--mp-steps-dot-item-icon-margin-left` | Public | `calc((var(--mp-steps-label-vertical-content-width) - var(--mp-steps-dot-item-icon-size)) / 2)` | Local CSS<br>`inset-inline-start`, `margin-inline-start` |
| `--mp-steps-dot-item-icon-size` | Public | `8px` | Local CSS<br>`height`, `inset-inline-start`, `margin-inline-end`, `margin-inline-start`, `margin-top`, `padding-top`, `top`, `width` |
| `--mp-steps-dot-item-icon-size-active` | Public | `10px` | Local CSS<br>`height`, `margin-inline-start`, `margin-top`, `width` |
| `--mp-steps-dot-item-tail-color-error` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`background-color` |
| `--mp-steps-dot-item-tail-color-process` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-steps-dot-item-tail-color-wait` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`background-color` |
| `--mp-steps-dot-item-tail-size` | Public | `1px` | Local CSS<br>`height`, `top` |
| `--mp-steps-dot-item-title-color-error` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-steps-dot-item-title-color-finish` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-steps-dot-item-title-color-process` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-steps-dot-item-title-color-wait` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-steps-dot-item-title-font-weight-active` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-steps-dot-vertical-item-description-margin-top` | Public | `4px` | Local CSS<br>`margin-top` |
| `--mp-steps-dot-vertical-item-dot-margin-top` | Public | `8px` | Local CSS<br>`margin-top` |
| `--mp-steps-dot-vertical-item-dot-margin-top-active` | Public | `calc(var(--mp-steps-dot-vertical-item-dot-margin-top) - (var(--mp-steps-dot-item-icon-size-active) - var(--mp-steps-dot-item-icon-size)))` | Local CSS<br>`margin-top` |
| `--mp-steps-dot-vertical-item-icon-margin-right` | Public | `16px` | Local CSS<br>`margin-inline-end` |
| `--mp-steps-dot-vertical-tail-padding-bottom` | Public | `2px` | Local CSS<br>`padding-bottom` |
| `--mp-steps-dot-vertical-tail-padding-top-extra` | Public | `4px` | Local CSS<br>`padding-top` |
| `--mp-steps-label-vertical-content-width` | Public | `100%` | Local CSS<br>`inset-inline-start`, `margin-inline-start` |
| `--mp-steps-navigation-arrow-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`border` |
| `--mp-steps-navigation-arrow-line-width` | Public | `2px` | Local CSS<br>`border` |
| `--mp-steps-navigation-arrow-right` | Public | `30px` | Local CSS<br>`inset-inline-end` |
| `--mp-steps-navigation-arrow-size` | Public | `6px` | Local CSS<br>`height`, `width` |
| `--mp-steps-navigation-arrow-spacing-right` | Public | `10px` | Local CSS<br>`padding-inline-end` |
| `--mp-steps-navigation-arrow-top` | Public | `10px` | Local CSS<br>`top` |
| `--mp-steps-navigation-content-margin-bottom` | Public | `20px` | Local CSS<br>`margin-bottom` |
| `--mp-steps-navigation-description-padding-right` | Public | `20px` | Local CSS<br>`padding-inline-end` |
| `--mp-steps-navigation-ink-background-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-steps-navigation-ink-height` | Public | `2px` | Local CSS<br>`height` |
| `--mp-steps-navigation-ink-spacing-left` | Public | `0` | Local CSS<br>`inset-inline-start` |
| `--mp-steps-navigation-ink-spacing-right` | Public | `30px` | Local CSS<br>`inset-inline-end` |
| `--mp-steps-navigation-margin-right` | Public | `32px` | Local CSS<br>`margin-inline-end` |
| `--mp-steps-navigation-padding-left` | Public | `20px` | Local CSS<br>`padding-inline-start` |
| `--mp-steps-node-font-weight` | Public | `500` | Local CSS<br>`font-weight` |
| `--mp-steps-size-md` | Public | `28px` | Local CSS<br>`height`, `inset-inline-start`, `line-height`, `margin-inline-start`, `margin-top`, `padding`, `padding-inline-end`, `top`, `width` |
| `--mp-steps-size-md-arrow` | Public | `72px` | Local CSS<br>`border-bottom`, `border-inline-start`, `border-top`, `height`, `inset-inline-end`, `padding-inline-start` |
| `--mp-steps-size-md-description-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-steps-size-md-icon-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-steps-size-md-item-icon-margin-left` | Public | `calc((var(--mp-steps-label-vertical-content-width) - var(--mp-steps-size-md)) / 2)` | Local CSS<br>`inset-inline-start`, `margin-inline-start` |
| `--mp-steps-size-md-title-font-size` | Public | `var(--mp-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-steps-size-sm` | Public | `24px` | Local CSS<br>`height`, `inset-inline-start`, `line-height`, `margin-inline-start`, `padding`, `padding-inline-end`, `top`, `width` |
| `--mp-steps-size-sm-arrow` | Public | `40px` | Local CSS<br>`border-bottom`, `border-inline-start`, `border-top`, `height`, `inset-inline-end`, `padding-inline-start` |
| `--mp-steps-size-sm-description-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-steps-size-sm-icon-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-steps-size-sm-item-icon-margin-left` | Public | `calc((var(--mp-steps-label-vertical-content-width) - var(--mp-steps-size-sm)) / 2)` | Local CSS<br>`inset-inline-start`, `margin-inline-start` |
| `--mp-steps-size-sm-title-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-steps-transition-duration-1` | Public | `0.1s` | Local CSS<br>`transition` |
| `--mp-steps-transition-timing-function-linear` | Public | `cubic-bezier(0, 0, 1, 1)` | Local CSS<br>`transition` |
| `--mp-steps-vertical-item-min-height` | Public | `90px` | Local CSS<br>`min-height` |

</div>

## swipe-cell

Source: `src/swipe-cell/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-swipe-cell-background-color` | Public | `transparent` | Local CSS<br>`background` |
| `--mp-swipe-cell-transition` | Public | `transform 0.2s ease` | Local CSS<br>`transition` |

</div>

## switch

Source: `src/switch/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-switch-border-radius` | Public | `var(--mp-sys-radius-pill)` | Local CSS<br>`border-radius` |
| `--mp-switch-checked-text-color` | Public | `var(--mp-switch-text-color)` | Local CSS<br>`color` |
| `--mp-switch-disabled-opacity` | Public | `0.5` | Local CSS<br>`opacity` |
| `--mp-switch-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-switch-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-switch-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-switch-gap` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`inset-inline-start`, `padding-inline` |
| `--mp-switch-handle-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background`, `color` |
| `--mp-switch-handle-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-switch-handle-size` | Public | `16px` | Local CSS<br>`height`, `inset-inline-start`, `padding-inline`, `width` |
| `--mp-switch-height` | Public | `24px` | Local CSS<br>`height` |
| `--mp-switch-hit-area` | Public | `0px` | Local CSS<br>`inset` |
| `--mp-switch-line-handle-size` | Public | `20px` | Local CSS<br>`height`, `inset-inline-start`, `padding-inline`, `width` |
| `--mp-switch-line-height` | Public | `12px` | Local CSS<br>`height` |
| `--mp-switch-loading-duration` | Public | `1s` | Local CSS<br>`animation` |
| `--mp-switch-outline-border-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background`, `border` |
| `--mp-switch-outline-border-width` | Public | `var(--mp-sys-border-width)` | Local CSS<br>`border` |
| `--mp-switch-ripple-duration` | Public | `400ms` | Local CSS<br>`animation` |
| `--mp-switch-ripple-scale` | Public | `2.4` | Local CSS<br>`transform` |
| `--mp-switch-shadow-color` | Public | `#0003` | Runtime reference (not visibility proof)<br>`switch/Switch.vue` |
| `--mp-switch-size-lg-scale` | Public | `1.2` | Local CSS<br>`font-size`, `height`, `inset-inline-start`, `min-width`, `padding-inline`, `width` |
| `--mp-switch-size-sm-scale` | Public | `0.8` | Local CSS<br>`font-size`, `height`, `inset-inline-start`, `min-width`, `padding-inline`, `width` |
| `--mp-switch-status-danger-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-switch-status-danger-handle-background-color` | Public | `var(--mp-switch-handle-background-color)` | Local CSS<br>`background` |
| `--mp-switch-status-danger-handle-color` | Public | `var(--mp-switch-status-danger-color)` | Local CSS<br>`color` |
| `--mp-switch-status-danger-text-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`color` |
| `--mp-switch-status-default-color` | Public | `var(--mp-sys-color-status-default)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-switch-status-default-handle-background-color` | Public | `var(--mp-switch-handle-background-color)`<br>`var(--mp-sys-color-surface-default)` (`:root[maple-theme='dark']`) | Local CSS<br>`background` |
| `--mp-switch-status-default-handle-color` | Public | `var(--mp-switch-status-default-color)`<br>`var(--mp-sys-color-content-primary)` (`:root[maple-theme='dark']`) | Local CSS<br>`color` |
| `--mp-switch-status-default-text-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-switch-status-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-switch-status-info-handle-background-color` | Public | `var(--mp-switch-handle-background-color)` | Local CSS<br>`background` |
| `--mp-switch-status-info-handle-color` | Public | `var(--mp-switch-status-info-color)` | Local CSS<br>`color` |
| `--mp-switch-status-info-text-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`color` |
| `--mp-switch-status-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-switch-status-primary-handle-background-color` | Public | `var(--mp-switch-handle-background-color)` | Local CSS<br>`background` |
| `--mp-switch-status-primary-handle-color` | Public | `var(--mp-switch-status-primary-color)` | Local CSS<br>`color` |
| `--mp-switch-status-primary-text-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-switch-status-secondary-color` | Public | `var(--mp-sys-color-status-secondary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-switch-status-secondary-handle-background-color` | Public | `var(--mp-switch-handle-background-color)` | Local CSS<br>`background` |
| `--mp-switch-status-secondary-handle-color` | Public | `var(--mp-switch-status-secondary-color)` | Local CSS<br>`color` |
| `--mp-switch-status-secondary-text-color` | Public | `var(--mp-sys-color-content-on-secondary)` | Local CSS<br>`color` |
| `--mp-switch-status-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-switch-status-success-handle-background-color` | Public | `var(--mp-switch-handle-background-color)` | Local CSS<br>`background` |
| `--mp-switch-status-success-handle-color` | Public | `var(--mp-switch-status-success-color)` | Local CSS<br>`color` |
| `--mp-switch-status-success-text-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`color` |
| `--mp-switch-status-tertiary-color` | Public | `var(--mp-sys-color-status-tertiary)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-switch-status-tertiary-handle-background-color` | Public | `var(--mp-switch-handle-background-color)` | Local CSS<br>`background` |
| `--mp-switch-status-tertiary-handle-color` | Public | `var(--mp-switch-status-tertiary-color)`<br>`var(--mp-sys-color-content-secondary)` (`:root[maple-theme='dark']`) | Local CSS<br>`color` |
| `--mp-switch-status-tertiary-text-color` | Public | `var(--mp-sys-color-content-on-tertiary)` | Local CSS<br>`color` |
| `--mp-switch-status-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background`, `border-color`, `color` |
| `--mp-switch-status-warning-handle-background-color` | Public | `var(--mp-switch-handle-background-color)` | Local CSS<br>`background` |
| `--mp-switch-status-warning-handle-color` | Public | `var(--mp-switch-status-warning-color)` | Local CSS<br>`color` |
| `--mp-switch-status-warning-text-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`color` |
| `--mp-switch-text-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`color` |
| `--mp-switch-tonal-handle-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`color` |
| `--mp-switch-tonal-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-switch-tonal-track-background-color` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background` |
| `--mp-switch-tonal-unchecked-handle-background-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background` |
| `--mp-switch-track-active-background-color` | Public | `var(--mp-sys-color-accent)` | Local CSS<br>`background`, `border-color` |
| `--mp-switch-track-background-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background` |
| `--mp-switch-track-error-background-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`background`, `border-color` |
| `--mp-switch-width` | Public | `40px` | Local CSS<br>`min-width` |

</div>

## tab-bar

Source: `src/tab-bar/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-tab-bar-background-color` | Public | `var(--mp-color-bg-2)` | Local CSS<br>`background-color` |
| `--mp-tab-bar-border-color` | Public | `var(--mp-color-border-2)` | Local CSS<br>`border-top` |
| `--mp-tab-bar-fab-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-tab-bar-fab-offset` | Public | `4px` | Local CSS<br>`inset-inline-end`, `margin-inline-end` |
| `--mp-tab-bar-height` | Public | `50px` | Local CSS<br>`height`, `inset-inline-end`, `margin-inline-end`, `margin-inline-start`, `width` |
| `--mp-tab-bar-item-active-background-color` | Public | `transparent` | Local CSS<br>`background-color` |
| `--mp-tab-bar-item-active-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-tab-bar-item-focus-color` | Public | `currentColor` | Needs review; do not depend on it |
| `--mp-tab-bar-item-focus-offset` | Public | `-2px` | Needs review; do not depend on it |
| `--mp-tab-bar-item-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-tab-bar-item-font-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-tab-bar-item-icon-margin-bottom` | Public | `5px` | Local CSS<br>`margin-top` |
| `--mp-tab-bar-item-icon-size` | Public | `22px` | Local CSS<br>`font-size` |
| `--mp-tab-bar-item-inactive-color` | Public | `var(--mp-color-text-2)` | Local CSS<br>`color` |
| `--mp-tab-bar-item-line-height` | Public | `1` | Local CSS<br>`line-height` |
| `--mp-tab-bar-item-variant-active-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-action-primary) 14%, var(--mp-tab-bar-background-color))` | Local CSS<br>`background-color` |
| `--mp-tab-bar-item-variant-active-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-tab-bar-item-variant-icon-container-border-radius` | Public | `100px` | Local CSS<br>`border-radius` |
| `--mp-tab-bar-item-variant-icon-container-height` | Public | `30px` | Local CSS<br>`height` |
| `--mp-tab-bar-item-variant-icon-container-max-width` | Public | `58px` | Local CSS<br>`max-width` |
| `--mp-tab-bar-variant-height` | Public | `66px` | Local CSS<br>`height` |
| `--mp-tab-bar-z-index` | Public | `1` | Runtime reference (not visibility proof)<br>`tab-bar/TabBar.vue` |

</div>

## table

Source: `src/table/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-table-body-background-color` | Public | `var(--mp-color-bg-2)` | Local CSS<br>`background-color` |
| `--mp-table-body-cell-background-color` | Public | `var(--mp-color-bg-2)` | Local CSS<br>`background-color` |
| `--mp-table-body-cell-text-color` | Public | `var(--mp-gray-10)` | Local CSS<br>`color` |
| `--mp-table-body-min-height` | Public | `40px` | Local CSS<br>`min-height` |
| `--mp-table-body-row-active-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background-color` |
| `--mp-table-body-row-active-dark-background-color` | Public | `var(--mp-gray-2)` | Local CSS<br>`background-color` |
| `--mp-table-body-row-hover-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background-color` |
| `--mp-table-body-sorted-cell-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background-color` |
| `--mp-table-body-stripe-row-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background-color` |
| `--mp-table-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border`, `border-bottom`, `border-inline-end`, `border-inline-start`, `border-top`, `box-shadow` |
| `--mp-table-border-radius` | Public | `var(--mp-sys-surface-card-radius)` | Local CSS<br>`border-radius`, `border-top-left-radius`, `border-top-right-radius` |
| `--mp-table-border-style` | Public | `solid` | Local CSS<br>`border`, `border-bottom`, `border-inline-end`, `border-inline-start`, `border-top` |
| `--mp-table-border-width` | Public | `var(--mp-sys-surface-card-border-width)` | Local CSS<br>`border`, `border-bottom`, `border-inline-end`, `border-inline-start`, `border-top`, `bottom`, `box-shadow`, `margin` |
| `--mp-table-column-handle-right` | Public | `-4px` | Local CSS<br>`inset-inline-end` |
| `--mp-table-column-handle-width` | Public | `8px` | Local CSS<br>`width` |
| `--mp-table-column-insert-empty-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-table-column-insert-empty-line-height` | Public | `22px` | Local CSS<br>`line-height` |
| `--mp-table-column-insert-empty-text-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-table-column-insert-group-margin-top` | Public | `16px` | Local CSS<br>`margin-top` |
| `--mp-table-column-insert-group-title-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-table-column-insert-group-title-line-height` | Public | `20px` | Local CSS<br>`line-height` |
| `--mp-table-column-insert-group-title-margin-bottom` | Public | `8px` | Local CSS<br>`margin-bottom` |
| `--mp-table-column-insert-group-title-text-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-table-column-insert-item-min-height` | Public | `32px` | Local CSS<br>`min-height` |
| `--mp-table-column-insert-max-height` | Public | `calc(100vh - 160px)` | Local CSS<br>`max-height` |
| `--mp-table-column-insert-padding` | Public | `16px 20px` | Local CSS<br>`padding` |
| `--mp-table-drag-handle-col-width` | Public | `40px` | Local CSS<br>`max-width`, `min-width`, `width` |
| `--mp-table-editable-body-cell-border-color` | Public | `var(--mp-color-white)` | Local CSS<br>`border` |
| `--mp-table-empty-height` | Public | `240px` | Local CSS<br>`height` |
| `--mp-table-empty-image-size` | Public | `48px` | Runtime reference (not visibility proof)<br>`font-size`, `height`, `width`<br>`table/table-impl.tsx` |
| `--mp-table-expand-button-border-radius` | Public | `2px` | Local CSS<br>`border-radius` |
| `--mp-table-expand-button-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-table-expand-button-margin-right` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`margin-inline-end` |
| `--mp-table-expand-button-size` | Public | `14px` | Local CSS<br>`height`, `line-height`, `width` |
| `--mp-table-expand-content-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background-color` |
| `--mp-table-expand-content-hover-background-color` | Public | `var(--mp-color-fill-1)` | Local CSS<br>`background-color` |
| `--mp-table-expand-icon-background-color` | Public | `var(--mp-gray-3)` | Local CSS<br>`background-color` |
| `--mp-table-expand-icon-border-color` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-table-expand-icon-border-width` | Public | `1px` | Local CSS<br>`border` |
| `--mp-table-expand-icon-col-width` | Public | `40px` | Local CSS<br>`max-width`, `min-width`, `width` |
| `--mp-table-expand-icon-color` | Public | `var(--mp-color-text-2)` | Local CSS<br>`color` |
| `--mp-table-expand-icon-hover-background-color` | Public | `var(--mp-gray-4)` | Local CSS<br>`background-color` |
| `--mp-table-expand-icon-hover-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-table-expand-icon-hover-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-table-expand-loading-icon-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-table-extra-column-icon-color` | Public | `var(--mp-color-text-2)` | Local CSS<br>`color` |
| `--mp-table-extra-column-icon-hover-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-table-filters-icon-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-table-filters-icon-hover-background-color` | Public | `var(--mp-color-fill-4)` | Local CSS<br>`background` |
| `--mp-table-filters-width` | Public | `24px` | Local CSS<br>`width` |
| `--mp-table-header-cell-action-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-table-header-cell-action-hover-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-table-header-cell-action-margin-left` | Public | `2px` | Local CSS<br>`margin-inline-start` |
| `--mp-table-header-cell-background-color` | Public | `var(--mp-gray-2)` | Local CSS<br>`background-color` |
| `--mp-table-header-cell-text-color` | Public | `var(--mp-gray-10)` | Local CSS<br>`color` |
| `--mp-table-header-filters-icon-active-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-table-header-filters-icon-color` | Public | `var(--mp-color-text-2)` | Local CSS<br>`color` |
| `--mp-table-header-filters-icon-hover-background-color` | Public | `var(--mp-gray-4)` | Local CSS<br>`background-color` |
| `--mp-table-header-sorted-cell-background-color` | Public | `var(--mp-gray-3)` | Local CSS<br>`background-color` |
| `--mp-table-header-sorted-cell-hover-background-color` | Public | `color-mix(in srgb, var(--mp-gray-4) 50%, transparent)` | Local CSS<br>`background-color` |
| `--mp-table-header-sorter-icon-active-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`color` |
| `--mp-table-header-sorter-icon-color` | Public | `var(--mp-gray-5)` | Local CSS<br>`color` |
| `--mp-table-header-sorter-icon-down-top` | Public | `-3px` | Local CSS<br>`top` |
| `--mp-table-header-sorter-icon-font-size` | Public | `12px` | Local CSS<br>`font-size` |
| `--mp-table-header-sorter-icon-height` | Public | `8px` | Local CSS<br>`height`, `line-height` |
| `--mp-table-header-sorter-icon-left` | Public | `1px` | Local CSS<br>`left` |
| `--mp-table-header-sorter-icon-margin-left` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`margin-inline-start` |
| `--mp-table-header-sorter-icon-next-color` | Public | `var(--mp-gray-6)` | Local CSS<br>`color` |
| `--mp-table-header-sorter-icon-up-top` | Public | `-2px` | Local CSS<br>`top` |
| `--mp-table-header-sorter-icon-width` | Public | `14px` | Local CSS<br>`width` |
| `--mp-table-header-text-font-weight` | Public | `var(--mp-sys-font-weight-medium)` | Local CSS<br>`font-weight` |
| `--mp-table-line-height` | Public | `var(--mp-line-height)` | Local CSS<br>`line-height` |
| `--mp-table-pagination-margin` | Public | `var(--mp-sys-space-5)` | Local CSS<br>`margin-bottom`, `margin-top` |
| `--mp-table-pagination-sticky-background-color` | Public | `var(--mp-color-bg-1)` | Local CSS<br>`background`, `background-color` |
| `--mp-table-pagination-sticky-padding` | Public | `12px 0` | Local CSS<br>`padding` |
| `--mp-table-resizing-border-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`border-inline-end-color` |
| `--mp-table-selection-col-width` | Public | `40px` | Local CSS<br>`max-width`, `min-width`, `width` |
| `--mp-table-shadow-left` | Public | `inset 6px 0 8px -3px rgba(0, 0, 0, 0.15)` | Local CSS<br>`box-shadow` |
| `--mp-table-shadow-right` | Public | `inset -6px 0 8px -3px rgba(0, 0, 0, 0.15)` | Local CSS<br>`box-shadow` |
| `--mp-table-shadow-wrapper-width` | Public | `10px` | Local CSS<br>`width` |
| `--mp-table-size-lg-extra-icon-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-table-size-lg-extra-padding-horizontal` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`padding` |
| `--mp-table-size-lg-font-size` | Public | `var(--mp-table-size-md-font-size)` | Local CSS<br>`font-size` |
| `--mp-table-size-lg-header-font-size` | Public | `var(--mp-table-size-md-header-font-size)` | Local CSS<br>`font-size` |
| `--mp-table-size-lg-padding-horizontal` | Public | `var(--mp-table-size-md-padding-horizontal)` | Local CSS<br>`margin`, `padding` |
| `--mp-table-size-lg-padding-vertical` | Public | `var(--mp-table-size-md-padding-vertical)` | Local CSS<br>`margin`, `padding` |
| `--mp-table-size-md-extra-icon-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-table-size-md-extra-padding-horizontal` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`padding` |
| `--mp-table-size-md-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-table-size-md-header-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-table-size-md-padding-horizontal` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`margin`, `padding` |
| `--mp-table-size-md-padding-vertical` | Public | `9px` | Local CSS<br>`margin`, `padding` |
| `--mp-table-size-sm-extra-icon-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-table-size-sm-extra-padding-horizontal` | Public | `var(--mp-sys-space-1)` | Local CSS<br>`padding` |
| `--mp-table-size-sm-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-table-size-sm-header-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-table-size-sm-padding-horizontal` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`margin`, `padding` |
| `--mp-table-size-sm-padding-vertical` | Public | `5px` | Local CSS<br>`margin`, `padding` |
| `--mp-table-size-xs-extra-icon-font-size` | Public | `14px` | Local CSS<br>`font-size` |
| `--mp-table-size-xs-extra-padding-horizontal` | Public | `var(--mp-sys-space-1)` | Local CSS<br>`padding` |
| `--mp-table-size-xs-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-table-size-xs-header-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-table-size-xs-padding-horizontal` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`margin`, `padding` |
| `--mp-table-size-xs-padding-vertical` | Public | `2px` | Local CSS<br>`margin`, `padding` |
| `--mp-table-sticky-scrollbar-height` | Public | `16px` | Local CSS<br>`height` |
| `--mp-table-sticky-scrollbar-opacity` | Public | `0.8` | Local CSS<br>`opacity` |
| `--mp-table-tfoot-background-color` | Public | `var(--mp-gray-2)` | Local CSS<br>`background-color` |
| `--mp-table-th-actions-margin-left` | Public | `8px` | Local CSS<br>`margin-inline-start` |
| `--mp-table-transition-duration` | Public | `var(--mp-sys-motion-duration-fast)` | Local CSS<br>`transition` |
| `--mp-table-transition-timing-function` | Public | `linear` | Local CSS<br>`transition` |

</div>

## tabs

Source: `src/tabs/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-tabs-active-font-weight` | Public | `var(--mp-sys-font-weight-semibold)` | Local CSS<br>`font-weight` |
| `--mp-tabs-active-shadow` | Public | `none` | Local CSS<br>`box-shadow` |
| `--mp-tabs-animation-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`animation` |
| `--mp-tabs-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background` |
| `--mp-tabs-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`background`, `border-color` |
| `--mp-tabs-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-tabs-border-width` | Public | `var(--mp-sys-border-width)` | Local CSS<br>`border`, `bottom`, `height`, `margin-inline-start` |
| `--mp-tabs-capsule-border-radius` | Public | `var(--mp-sys-radius-lg)` | Local CSS<br>`border-radius` |
| `--mp-tabs-content-padding` | Public | `var(--mp-sys-space-5)` | Local CSS<br>`padding-block`, `padding-inline-start` |
| `--mp-tabs-control-height` | Public | `var(--mp-sys-control-height-xs)` | Local CSS<br>`min-height`, `min-width` |
| `--mp-tabs-focus-offset` | Public | `-3px` | Needs review; do not depend on it |
| `--mp-tabs-focus-width` | Public | `2px` | Needs review; do not depend on it |
| `--mp-tabs-group-padding` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`padding` |
| `--mp-tabs-header-padding` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`padding-inline` |
| `--mp-tabs-hover-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background` |
| `--mp-tabs-icon-gap` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`gap` |
| `--mp-tabs-indicator-border-radius` | Public | `1px` | Local CSS<br>`border-radius` |
| `--mp-tabs-indicator-size` | Public | `2px` | Local CSS<br>`height`, `width` |
| `--mp-tabs-muted-background-color` | Public | `var(--mp-sys-color-surface-muted)` | Local CSS<br>`background` |
| `--mp-tabs-nav-gap` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`gap` |
| `--mp-tabs-size-lg-tab-font-size` | Public | `var(--mp-sys-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-tabs-size-lg-tab-height` | Public | `var(--mp-sys-control-height-lg)` | Local CSS<br>`min-height` |
| `--mp-tabs-size-lg-tab-padding` | Public | `10px var(--mp-sys-space-7)` | Local CSS<br>`padding` |
| `--mp-tabs-size-md-tab-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-tabs-size-md-tab-height` | Public | `var(--mp-sys-control-height-md)` | Local CSS<br>`min-height` |
| `--mp-tabs-size-md-tab-padding` | Public | `var(--mp-sys-space-4) var(--mp-sys-space-6)` | Local CSS<br>`padding` |
| `--mp-tabs-size-sm-tab-font-size` | Public | `var(--mp-sys-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-tabs-size-sm-tab-height` | Public | `var(--mp-sys-control-height-sm)` | Local CSS<br>`min-height` |
| `--mp-tabs-size-sm-tab-padding` | Public | `var(--mp-sys-space-3) var(--mp-sys-space-5)` | Local CSS<br>`padding` |
| `--mp-tabs-size-xl-tab-font-size` | Public | `var(--mp-sys-font-size-xl)` | Local CSS<br>`font-size` |
| `--mp-tabs-size-xl-tab-height` | Public | `var(--mp-sys-control-height-xl)` | Local CSS<br>`min-height` |
| `--mp-tabs-size-xl-tab-padding` | Public | `var(--mp-sys-space-5) var(--mp-sys-space-8)` | Local CSS<br>`padding` |
| `--mp-tabs-size-xs-tab-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-tabs-size-xs-tab-height` | Public | `var(--mp-sys-control-height-xs)` | Local CSS<br>`min-height` |
| `--mp-tabs-size-xs-tab-padding` | Public | `var(--mp-sys-space-2) var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-tabs-tab-gap` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`gap`, `margin-inline-start` |
| `--mp-tabs-title-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-tabs-title-text-color-active` | Public | `var(--mp-sys-color-content-accent)` | Local CSS<br>`background`, `border-bottom-color`, `color` |
| `--mp-tabs-title-text-color-disabled` | Public | `var(--mp-sys-color-content-disabled)` | Local CSS<br>`color` |
| `--mp-tabs-touch-target` | Public | `var(--mp-sys-control-touch-target)` | Local CSS<br>`min-height`, `min-width` |

</div>

## tag

Source: `src/tag/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-tag-background-color-not-checked-hover` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background-color` |
| `--mp-tag-blue-background-color` | Public | `var(--mp-blue-1)` | Local CSS<br>`background-color` |
| `--mp-tag-blue-background-color-hover` | Public | `var(--mp-blue-2)` | Local CSS<br>`background-color` |
| `--mp-tag-blue-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-blue-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-blue-icon-color` | Public | `var(--mp-blue-6)` | Local CSS<br>`color` |
| `--mp-tag-blue-text-color` | Public | `var(--mp-blue-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-border-radius` | Public | `var(--mp-sys-radius-sm)` | Local CSS<br>`border-radius` |
| `--mp-tag-border-type` | Public | `solid` | Local CSS<br>`border` |
| `--mp-tag-border-width` | Public | `var(--mp-sys-border-width)` | Local CSS<br>`border`, `line-height` |
| `--mp-tag-brand-background-color` | Public | `var(--mp-brand-1)` | Local CSS<br>`background-color` |
| `--mp-tag-brand-background-color-hover` | Public | `var(--mp-brand-2)` | Local CSS<br>`background-color` |
| `--mp-tag-brand-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-brand-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-brand-icon-color` | Public | `var(--mp-brand-6)` | Local CSS<br>`color` |
| `--mp-tag-brand-text-color` | Public | `var(--mp-brand-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-close-font-size` | Public | `var(--mp-tag-size-md-font-size)` | Local CSS<br>`font-size` |
| `--mp-tag-close-margin-left` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`margin-inline-start` |
| `--mp-tag-custom-text-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-tag-cyan-background-color` | Public | `var(--mp-cyan-1)` | Local CSS<br>`background-color` |
| `--mp-tag-cyan-background-color-hover` | Public | `var(--mp-cyan-2)` | Local CSS<br>`background-color` |
| `--mp-tag-cyan-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-cyan-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-cyan-icon-color` | Public | `var(--mp-cyan-6)` | Local CSS<br>`color` |
| `--mp-tag-cyan-text-color` | Public | `var(--mp-cyan-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-default-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-primary) var(--mp-sys-recipe-tonal-neutral-default), transparent)` | Local CSS<br>`background-color` |
| `--mp-tag-default-background-color-hover` | Public | `var(--mp-color-fill-3)` | Local CSS<br>`background-color` |
| `--mp-tag-default-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-default-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-default-icon-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-tag-default-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-tag-fade-duration` | Public | `var(--mp-sys-motion-duration-fast)` | Local CSS<br>`transition` |
| `--mp-tag-gold-background-color` | Public | `var(--mp-gold-1)` | Local CSS<br>`background-color` |
| `--mp-tag-gold-background-color-hover` | Public | `var(--mp-gold-2)` | Local CSS<br>`background-color` |
| `--mp-tag-gold-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-gold-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-gold-icon-color` | Public | `var(--mp-gold-6)` | Local CSS<br>`color` |
| `--mp-tag-gold-text-color` | Public | `var(--mp-gold-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-gray-background-color` | Public | `var(--mp-gray-2)` | Local CSS<br>`background-color` |
| `--mp-tag-gray-background-color-hover` | Public | `var(--mp-gray-3)` | Local CSS<br>`background-color` |
| `--mp-tag-gray-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-gray-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-gray-icon-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-tag-gray-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-green-background-color` | Public | `var(--mp-green-1)` | Local CSS<br>`background-color` |
| `--mp-tag-green-background-color-hover` | Public | `var(--mp-green-2)` | Local CSS<br>`background-color` |
| `--mp-tag-green-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-green-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-green-icon-color` | Public | `var(--mp-green-6)` | Local CSS<br>`color` |
| `--mp-tag-green-text-color` | Public | `var(--mp-green-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-icon-margin-right` | Public | `var(--mp-sys-space-3)` | Local CSS<br>`margin-inline-end` |
| `--mp-tag-lime-background-color` | Public | `var(--mp-lime-1)` | Local CSS<br>`background-color` |
| `--mp-tag-lime-background-color-hover` | Public | `var(--mp-lime-2)` | Local CSS<br>`background-color` |
| `--mp-tag-lime-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-lime-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-lime-icon-color` | Public | `var(--mp-lime-6)` | Local CSS<br>`color` |
| `--mp-tag-lime-text-color` | Public | `var(--mp-lime-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-magenta-background-color` | Public | `var(--mp-magenta-1)` | Local CSS<br>`background-color` |
| `--mp-tag-magenta-background-color-hover` | Public | `var(--mp-magenta-2)` | Local CSS<br>`background-color` |
| `--mp-tag-magenta-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-magenta-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-magenta-icon-color` | Public | `var(--mp-magenta-6)` | Local CSS<br>`color` |
| `--mp-tag-magenta-text-color` | Public | `var(--mp-magenta-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-orange-background-color` | Public | `var(--mp-orange-1)` | Local CSS<br>`background-color` |
| `--mp-tag-orange-background-color-hover` | Public | `var(--mp-orange-2)` | Local CSS<br>`background-color` |
| `--mp-tag-orange-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-orange-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-orange-icon-color` | Public | `var(--mp-orange-6)` | Local CSS<br>`color` |
| `--mp-tag-orange-text-color` | Public | `var(--mp-orange-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-orangered-background-color` | Public | `var(--mp-orangered-1)` | Local CSS<br>`background-color` |
| `--mp-tag-orangered-background-color-hover` | Public | `var(--mp-orangered-2)` | Local CSS<br>`background-color` |
| `--mp-tag-orangered-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-orangered-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-orangered-icon-color` | Public | `var(--mp-orangered-6)` | Local CSS<br>`color` |
| `--mp-tag-orangered-text-color` | Public | `var(--mp-orangered-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-padding-horizontal` | Public | `8px` | Local CSS<br>`padding` |
| `--mp-tag-padding-vertical` | Public | `0` | Local CSS<br>`line-height`, `padding` |
| `--mp-tag-pinkpurple-background-color` | Public | `var(--mp-pinkpurple-1)` | Local CSS<br>`background-color` |
| `--mp-tag-pinkpurple-background-color-hover` | Public | `var(--mp-pinkpurple-2)` | Local CSS<br>`background-color` |
| `--mp-tag-pinkpurple-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-pinkpurple-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-pinkpurple-icon-color` | Public | `var(--mp-pinkpurple-6)` | Local CSS<br>`color` |
| `--mp-tag-pinkpurple-text-color` | Public | `var(--mp-pinkpurple-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-purple-background-color` | Public | `var(--mp-purple-1)` | Local CSS<br>`background-color` |
| `--mp-tag-purple-background-color-hover` | Public | `var(--mp-purple-2)` | Local CSS<br>`background-color` |
| `--mp-tag-purple-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-purple-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-purple-icon-color` | Public | `var(--mp-purple-6)` | Local CSS<br>`color` |
| `--mp-tag-purple-text-color` | Public | `var(--mp-purple-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-red-background-color` | Public | `var(--mp-red-1)` | Local CSS<br>`background-color` |
| `--mp-tag-red-background-color-hover` | Public | `var(--mp-red-2)` | Local CSS<br>`background-color` |
| `--mp-tag-red-border-color` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-red-border-color-hover` | Public | `transparent` | Local CSS<br>`border-color` |
| `--mp-tag-red-icon-color` | Public | `var(--mp-red-6)` | Local CSS<br>`color` |
| `--mp-tag-red-text-color` | Public | `var(--mp-red-6)` | Local CSS<br>`background-color`, `border`, `border-color`, `color` |
| `--mp-tag-size-lg` | Public | `30px` | Local CSS<br>`height`, `line-height` |
| `--mp-tag-size-lg-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-tag-size-md` | Public | `26px` | Local CSS<br>`height`, `line-height` |
| `--mp-tag-size-md-font-size` | Public | `var(--mp-sys-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-tag-size-sm` | Public | `22px` | Local CSS<br>`height`, `line-height` |
| `--mp-tag-size-sm-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-tag-size-xl` | Public | `34px` | Local CSS<br>`height`, `line-height` |
| `--mp-tag-size-xl-font-size` | Public | `var(--mp-sys-font-size-lg)` | Local CSS<br>`font-size` |
| `--mp-tag-size-xs` | Public | `18px` | Local CSS<br>`height`, `line-height` |
| `--mp-tag-size-xs-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-tag-status-danger-background-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background-color` |
| `--mp-tag-status-danger-text-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`color` |
| `--mp-tag-status-info-background-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background-color` |
| `--mp-tag-status-info-text-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`color` |
| `--mp-tag-status-primary-background-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-tag-status-primary-text-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-tag-status-secondary-background-color` | Public | `var(--mp-sys-color-status-secondary)` | Local CSS<br>`background-color` |
| `--mp-tag-status-secondary-text-color` | Public | `var(--mp-sys-color-content-on-secondary)` | Local CSS<br>`color` |
| `--mp-tag-status-success-background-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background-color` |
| `--mp-tag-status-success-text-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`color` |
| `--mp-tag-status-tertiary-background-color` | Public | `var(--mp-sys-color-status-tertiary)` | Local CSS<br>`background-color` |
| `--mp-tag-status-tertiary-text-color` | Public | `var(--mp-sys-color-content-on-tertiary)` | Local CSS<br>`color` |
| `--mp-tag-status-warning-background-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background-color` |
| `--mp-tag-status-warning-text-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`color` |
| `--mp-tag-text-font-weight` | Public | `var(--mp-sys-font-weight-medium)` | Local CSS<br>`font-weight` |
| `--mp-tag-variant-default-default-background-color` | Public | `var(--mp-sys-color-status-default)` | Local CSS<br>`background-color` |
| `--mp-tag-variant-default-default-text-color` | Public | `var(--mp-sys-color-content-on-default)` | Local CSS<br>`color` |
| `--mp-tag-variant-outline-default-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border` |
| `--mp-tag-variant-outline-default-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-tag-variant-outline-status-danger-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`border`, `color` |
| `--mp-tag-variant-outline-status-info-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`border`, `color` |
| `--mp-tag-variant-outline-status-primary-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`border`, `color` |
| `--mp-tag-variant-outline-status-secondary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`border`, `color` |
| `--mp-tag-variant-outline-status-success-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`border`, `color` |
| `--mp-tag-variant-outline-status-tertiary-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`border`, `color` |
| `--mp-tag-variant-outline-status-warning-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`border`, `color` |
| `--mp-tag-variant-tonal-status-danger-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-danger) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-tag-variant-tonal-status-danger-text-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`color` |
| `--mp-tag-variant-tonal-status-info-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-info) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-tag-variant-tonal-status-info-text-color` | Public | `var(--mp-sys-color-content-info)` | Local CSS<br>`color` |
| `--mp-tag-variant-tonal-status-primary-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-brand) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-tag-variant-tonal-status-primary-text-color` | Public | `var(--mp-sys-color-content-brand)` | Local CSS<br>`color` |
| `--mp-tag-variant-tonal-status-secondary-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-secondary) var(--mp-sys-recipe-tonal-neutral-secondary), transparent)` | Local CSS<br>`background-color` |
| `--mp-tag-variant-tonal-status-secondary-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-tag-variant-tonal-status-success-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-success) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-tag-variant-tonal-status-success-text-color` | Public | `var(--mp-sys-color-content-success)` | Local CSS<br>`color` |
| `--mp-tag-variant-tonal-status-tertiary-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-tertiary) var(--mp-sys-recipe-tonal-neutral-tertiary), transparent)` | Local CSS<br>`background-color` |
| `--mp-tag-variant-tonal-status-tertiary-text-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`color` |
| `--mp-tag-variant-tonal-status-warning-background-color` | Public | `color-mix(in srgb, var(--mp-sys-color-content-warning) var(--mp-sys-recipe-tonal-mix), transparent)` | Local CSS<br>`background-color` |
| `--mp-tag-variant-tonal-status-warning-text-color` | Public | `var(--mp-sys-color-content-warning)` | Local CSS<br>`color` |

</div>

## textarea

Source: `src/textarea/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-textarea-caret-color` | Public | `var(--mp-field-caret-color)` | Local CSS<br>`caret-color` |
| `--mp-textarea-counter-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-textarea-counter-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-textarea-counter-margin-top` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`margin-block-start` |
| `--mp-textarea-font-size` | Public | `16px` | Local CSS<br>`font-size` |
| `--mp-textarea-height` | Public | `auto` | Local CSS<br>`height` |
| `--mp-textarea-line-height` | Public | `1.5` | Local CSS<br>`line-height` |
| `--mp-textarea-min-height` | Public | `96px` | Local CSS<br>`min-height` |
| `--mp-textarea-padding-horizontal` | Public | `0px` | Local CSS<br>`padding`, `padding-inline-end` |
| `--mp-textarea-padding-vertical` | Public | `var(--mp-field-content-padding-vertical)` | Local CSS<br>`padding` |
| `--mp-textarea-placeholder-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |

</div>

## time

Source: `src/time/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-time-panel-actions-padding` | Public | `8px` | Local CSS<br>`padding` |
| `--mp-time-panel-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background` |
| `--mp-time-panel-border` | Public | `var(--mp-color-border-2)` | Local CSS<br>`border`, `border-top` |
| `--mp-time-panel-border-radius` | Public | `8px` | Local CSS<br>`border-radius` |
| `--mp-time-picker-actions-padding` | Public | `0 8px 12px 8px` | Local CSS<br>`padding` |
| `--mp-time-picker-body-background-color` | Public | `#fff` | Local CSS<br>`background` |
| `--mp-time-picker-border-radius` | Public | `4px` | Local CSS<br>`border-radius` |
| `--mp-time-picker-column-label-height` | Public | `var(--mp-internal-temporal-panel-column-label-height)` | Local CSS<br>`height` |
| `--mp-time-picker-font-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-time-picker-min-width` | Public | `290px` | Local CSS<br>`min-width` |
| `--mp-time-popover-gap` | Public | `32px` | Local CSS<br>`max-height`, `max-width` |
| `--mp-time-popover-max-height` | Public | `calc(100dvh - var(--mp-time-popover-gap))` | Local CSS<br>`max-height` |
| `--mp-time-popover-width` | Public | `320px` | Local CSS<br>`width` |
| `--mp-time-title-font-size` | Public | `var(--mp-picker-title-font-size, 16px)` | Local CSS<br>`font-size` |
| `--mp-time-title-text-color` | Public | `var(--mp-picker-title-text-color, #555)` | Local CSS<br>`color` |
| `--mp-time-toolbar-height` | Public | `var(--mp-picker-toolbar-height, 44px)` | Local CSS<br>`height` |
| `--mp-time-toolbar-padding` | Public | `var(--mp-picker-toolbar-padding, 0 4px)` | Local CSS<br>`padding` |

</div>

## time-range

Source: `src/time-range/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-time-range-picker-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background`, `background-image` |
| `--mp-time-range-picker-border-radius` | Public | `var(--mp-time-picker-border-radius, 4px)` | Local CSS<br>`border-radius` |
| `--mp-time-range-picker-column-label-height` | Public | `var(--mp-internal-temporal-panel-column-label-height)` | Local CSS<br>`height` |
| `--mp-time-range-picker-next-day-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-time-range-title-font-size` | Public | `var(--mp-picker-title-font-size, 16px)` | Local CSS<br>`font-size` |
| `--mp-time-range-title-text-color` | Public | `var(--mp-picker-title-text-color, #555)` | Local CSS<br>`color` |
| `--mp-time-range-toolbar-height` | Public | `var(--mp-picker-toolbar-height, 44px)` | Local CSS<br>`height` |
| `--mp-time-range-toolbar-padding` | Public | `var(--mp-picker-toolbar-padding, 0 4px)` | Local CSS<br>`padding` |

</div>

## timeline

Source: `src/timeline/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-timeline-alternate-horizontal-min-height` | Public | `200px` | Local CSS<br>`min-height` |
| `--mp-timeline-content-text-color` | Public | `var(--mp-color-text-1)` | Local CSS<br>`color` |
| `--mp-timeline-dot-background-color` | Public | `var(--mp-primary-6)` | Local CSS<br>`background-color`, `border`, `color` |
| `--mp-timeline-dot-background-color-hollow` | Public | `var(--mp-color-bg-2)` | Local CSS<br>`background-color` |
| `--mp-timeline-dot-border-radius` | Public | `50%` | Local CSS<br>`border-radius` |
| `--mp-timeline-dot-border-width-hollow` | Public | `2px` | Local CSS<br>`border` |
| `--mp-timeline-dot-size-width` | Public | `6px` | Local CSS<br>`bottom`, `height`, `inset-inline-start`, `left`, `margin-left`, `margin-top`, `padding-bottom`, `padding-left`, `padding-right`, `padding-top`, `top`, `width` |
| `--mp-timeline-font-content-size` | Public | `var(--mp-font-size-md)` | Local CSS<br>`bottom`, `font-size`, `height`, `line-height`, `top` |
| `--mp-timeline-font-label-size` | Public | `var(--mp-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-timeline-horizontal-dot-content-height` | Public | `6px` | Local CSS<br>`height`, `line-height` |
| `--mp-timeline-horizontal-margin-content-spacing` | Public | `16px` | Local CSS<br>`margin-bottom`, `margin-top`, `padding-bottom`, `padding-top` |
| `--mp-timeline-horizontal-margin-line-left` | Public | `6px` | Local CSS<br>`inset-inline-start` |
| `--mp-timeline-horizontal-margin-line-right` | Public | `4px` | Local CSS<br>`inset-inline-end` |
| `--mp-timeline-item-min-height` | Public | `78px` | Local CSS<br>`min-height` |
| `--mp-timeline-label-relative-horizontal-margin` | Public | `52px` | Local CSS<br>`margin-bottom`, `margin-top` |
| `--mp-timeline-label-relative-margin` | Public | `100px` | Local CSS<br>`margin-left`, `margin-right` |
| `--mp-timeline-label-relative-max-width` | Public | `100px` | Local CSS<br>`max-width` |
| `--mp-timeline-label-text-color` | Public | `var(--mp-color-text-3)` | Local CSS<br>`color` |
| `--mp-timeline-line-background-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border-color` |
| `--mp-timeline-size-line-width` | Public | `1px` | Local CSS<br>`border-left-width`, `border-top-width`, `height`, `width` |
| `--mp-timeline-vertical-margin-content-bottom` | Public | `4px` | Local CSS<br>`margin-bottom` |
| `--mp-timeline-vertical-margin-content-left` | Public | `16px` | Local CSS<br>`margin-left`, `margin-right`, `padding-left`, `padding-right` |
| `--mp-timeline-vertical-margin-line-bottom` | Public | `4px` | Local CSS<br>`bottom` |
| `--mp-timeline-vertical-margin-line-top` | Public | `4px` | Local CSS<br>`top` |

</div>

## tooltip

Source: `src/tooltip/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-tooltip-animation-duration` | Public | `var(--mp-sys-motion-duration-standard)` | Local CSS<br>`transition` |
| `--mp-tooltip-backdrop-filter` | Public | `var(--mp-sys-backdrop-filter-popup)` | Local CSS<br>`backdrop-filter` |
| `--mp-tooltip-background-color` | Public | `var(--mp-sys-color-surface-tooltip)` | Local CSS<br>`background-color` |
| `--mp-tooltip-border-color` | Public | `transparent` | Local CSS<br>`border` |
| `--mp-tooltip-border-radius` | Public | `var(--mp-sys-radius-sm)` | Local CSS<br>`border-radius` |
| `--mp-tooltip-border-width` | Public | `var(--mp-sys-popup-border-width)` | Local CSS<br>`border` |
| `--mp-tooltip-box-shadow` | Public | `var(--mp-sys-shadow-sm)` | Local CSS<br>`box-shadow` |
| `--mp-tooltip-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-tooltip-line-height` | Public | `var(--mp-line-height)` | Local CSS<br>`line-height` |
| `--mp-tooltip-max-width` | Public | `350px` | Local CSS<br>`max-width` |
| `--mp-tooltip-opacity` | Public | `1` | Local CSS<br>`opacity` |
| `--mp-tooltip-padding-horizontal` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`padding` |
| `--mp-tooltip-padding-vertical` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-tooltip-size-xs-font-size` | Public | `var(--mp-sys-font-size-xs)` | Local CSS<br>`font-size` |
| `--mp-tooltip-size-xs-padding-horizontal` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-tooltip-size-xs-padding-vertical` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`padding` |
| `--mp-tooltip-status-danger-background-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background-color` |
| `--mp-tooltip-status-danger-text-color` | Public | `var(--mp-sys-color-content-on-danger)` | Local CSS<br>`color` |
| `--mp-tooltip-status-info-background-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background-color` |
| `--mp-tooltip-status-info-text-color` | Public | `var(--mp-sys-color-content-on-info)` | Local CSS<br>`color` |
| `--mp-tooltip-status-primary-background-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background-color` |
| `--mp-tooltip-status-primary-text-color` | Public | `var(--mp-sys-color-content-on-action)` | Local CSS<br>`color` |
| `--mp-tooltip-status-success-background-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background-color` |
| `--mp-tooltip-status-success-text-color` | Public | `var(--mp-sys-color-content-on-success)` | Local CSS<br>`color` |
| `--mp-tooltip-status-warning-background-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background-color` |
| `--mp-tooltip-status-warning-text-color` | Public | `var(--mp-sys-color-content-on-warning)` | Local CSS<br>`color` |
| `--mp-tooltip-text-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |

</div>

## trigger

Source: `src/trigger/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-trigger-arrow-background-color` | Public | `var(--mp-sys-color-surface-overlay)` | Local CSS<br>`background-color` |
| `--mp-trigger-arrow-border-radius` | Public | `var(--mp-sys-radius-sm)` | Local CSS<br>`border-radius` |
| `--mp-trigger-arrow-size` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`border-radius`, `height`, `width` |
| `--mp-trigger-transition-duration` | Public | `var(--mp-sys-motion-duration-fast)` | Local CSS<br>`transition` |
| `--mp-trigger-transition-easing` | Public | `var(--mp-sys-motion-easing-standard)` | Local CSS<br>`transition` |

</div>

## upload

Source: `src/upload/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-upload-action-size` | Public | `var(--mp-sys-control-touch-target)` | Local CSS<br>`height`, `width` |
| `--mp-upload-active-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`accent-color`, `border-color` |
| `--mp-upload-background-color` | Public | `var(--mp-sys-color-surface-default)` | Local CSS<br>`background` |
| `--mp-upload-border-color` | Public | `var(--mp-sys-color-border-default)` | Local CSS<br>`border` |
| `--mp-upload-border-radius` | Public | `var(--mp-sys-radius-md)` | Local CSS<br>`border-radius` |
| `--mp-upload-card-size` | Public | `calc(var(--mp-sys-control-height-md) * 2)` | Local CSS<br>`height`, `min-height`, `width` |
| `--mp-upload-disabled-opacity` | Public | `0.56` | Local CSS<br>`opacity` |
| `--mp-upload-duration-background-color` | Public | `var(--mp-sys-color-surface-tooltip)` | Local CSS<br>`background` |
| `--mp-upload-duration-border-radius` | Public | `var(--mp-sys-radius-sm)` | Local CSS<br>`border-radius` |
| `--mp-upload-duration-color` | Public | `var(--mp-sys-color-content-on-dark)` | Local CSS<br>`color` |
| `--mp-upload-duration-font-size` | Public | `var(--mp-sys-font-size-sm)` | Local CSS<br>`font-size` |
| `--mp-upload-duration-padding` | Public | `var(--mp-sys-space-1) var(--mp-sys-space-2)` | Local CSS<br>`padding` |
| `--mp-upload-error-color` | Public | `var(--mp-sys-color-content-danger)` | Local CSS<br>`border-color`, `color` |
| `--mp-upload-font-size` | Public | `var(--mp-sys-font-size-md)` | Local CSS<br>`font-size` |
| `--mp-upload-gap` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`gap` |
| `--mp-upload-hover-background-color` | Public | `var(--mp-sys-color-state-hover)` | Local CSS<br>`background` |
| `--mp-upload-item-min-height` | Public | `var(--mp-sys-control-height-md)` | Local CSS<br>`min-height` |
| `--mp-upload-item-padding` | Public | `var(--mp-sys-space-4)` | Local CSS<br>`padding` |
| `--mp-upload-progress-height` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`height` |
| `--mp-upload-secondary-text-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`color` |
| `--mp-upload-status-danger-color` | Public | `var(--mp-sys-color-status-danger)` | Local CSS<br>`background`, `border-color` |
| `--mp-upload-status-info-color` | Public | `var(--mp-sys-color-status-info)` | Local CSS<br>`background`, `border-color` |
| `--mp-upload-status-primary-color` | Public | `var(--mp-sys-color-action-primary)` | Local CSS<br>`background`, `border-color` |
| `--mp-upload-status-secondary-color` | Public | `var(--mp-sys-color-content-secondary)` | Local CSS<br>`background`, `border-color` |
| `--mp-upload-status-success-color` | Public | `var(--mp-sys-color-status-success)` | Local CSS<br>`background`, `border-color` |
| `--mp-upload-status-tertiary-color` | Public | `var(--mp-sys-color-content-tertiary)` | Local CSS<br>`background`, `border-color` |
| `--mp-upload-status-warning-color` | Public | `var(--mp-sys-color-status-warning)` | Local CSS<br>`background`, `border-color` |
| `--mp-upload-text-color` | Public | `var(--mp-sys-color-content-primary)` | Local CSS<br>`color` |
| `--mp-upload-thumb-size` | Public | `var(--mp-sys-control-height-lg)` | Local CSS<br>`height`, `width` |
| `--mp-upload-trigger-draggable-min-height` | Public | `calc(var(--mp-sys-control-height-md) * 2)` | Local CSS<br>`min-height` |
| `--mp-upload-trigger-min-height` | Public | `var(--mp-sys-control-height-md)` | Local CSS<br>`min-height` |
| `--mp-upload-trigger-padding-horizontal` | Public | `var(--mp-sys-space-6)` | Local CSS<br>`padding-inline` |

</div>

## verification-code

Source: `src/verification-code/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-verification-code-cell-background-color` | Public | `var(--mp-field-variant-outline-background-color)` | Cross-component CSS<br>`background` |
| `--mp-verification-code-cell-border-color` | Public | `var(--mp-field-variant-outline-border-color)` | Cross-component CSS<br>`border`, `border-color` |
| `--mp-verification-code-cell-border-radius` | Public | `var(--mp-field-border-radius)` | Cross-component CSS<br>`border-end-end-radius`, `border-end-start-radius`, `border-radius`, `border-start-end-radius`, `border-start-start-radius` |
| `--mp-verification-code-cell-border-width` | Public | `var(--mp-field-border-width)` | Local CSS<br>`border`, `border-bottom`, `margin-inline-start`, `margin-left`, `min-height`, `padding-inline-start` |
| `--mp-verification-code-cell-height` | Public | `initial` | Local CSS<br>`height` |
| `--mp-verification-code-cell-max-width` | Public | `initial` | Local CSS<br>`flex` |
| `--mp-verification-code-gutter` | Public | `var(--mp-sys-space-2)` | Local CSS<br>`gap` |
| `--mp-verification-code-input-font-size` | Public | `initial` | Local CSS<br>`font-size` |
| `--mp-verification-code-input-text-color` | Public | `var(--mp-field-control-text-color)` | Cross-component CSS<br>`color` |

</div>

## watermark

Source: `src/watermark/style/token.less`

<div class="token-reference-table" style="max-width: 100%; overflow-x: auto;">

| Variable | Layer | Declaration / condition | Consumer / CSS properties |
| --- | --- | --- | --- |
| `--mp-watermark-content-color` | Public | `rgba(0, 0, 0, 0.15)` | Runtime reference (not visibility proof)<br>`watermark/watermark.tsx` |

</div>
