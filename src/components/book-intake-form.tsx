'use client'

import Image from 'next/image'
import { useActionState, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'

import { submitBook, type BookIntakeState } from '@/app/actions/book-intake'
import { PairedRowsField } from '@/components/paired-rows-field'
import { ReviewNotice } from '@/components/review-notice'
import { useFormErrors, type FormErrorField } from '@/components/form-error-summary'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ALLOWED_IMAGE_TYPES, MAX_PICK_BYTES, downscaleImage } from '@/lib/intake/downscale'
import { slugify } from '@/lib/intake/mapping'
import {
  CREDIT_ROLES,
  GENRES,
  FORMATS,
  LINK_KINDS,
  MATURITY_TIERS,
  MATURITY_TIER_LABELS,
  MATURITY_TIER_DESCRIPTIONS,
  SINGLE_VOLUME_FORMATS,
  STATUSES,
  linkKindForHost,
} from '@/lib/taxonomy'
import { urlFor } from '@/sanity/image'
import { cn } from '@/lib/utils'
import type {
  BookIntakeSettings,
  CreatorIntakeSettings,
  FormErrorsSettings,
  ReviewNoticeSettings,
} from '@/lib/site-settings'
import type { SanityImage } from '@/lib/types'

/**
 * On-site book intake. Presentational: book-specific copy comes in as `copy`;
 * the generic strings shared with the creator form (sign-in button, add/remove,
 * URL placeholder, image errors, current-image hint) come in as `common` so
 * they aren't duplicated in Sanity. The write lives in the `submitBook` action.
 *
 * Same shape as the creator form: plain multipart <form action={…}> that works
 * without JS, with a searchable picker for editing an existing book. The creator
 * dropdown is scoped to creators the signed-in user owns.
 */

const INITIAL: BookIntakeState = { status: 'idle' }

const fieldClass =
  'focus-visible:ring-ring w-full border border-white/20 bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:outline-none aria-[invalid=true]:border-destructive'
const labelClass = 'block text-xs tracking-widest uppercase'
// Helper text is meant to be read, so it takes the full foreground (not muted).
const hintClass = 'text-foreground text-xs'

export interface BookPickerItem {
  _id: string
  title: string
  creatorName: string | null
}

export interface OwnedCreator {
  _id: string
  name: string
}

/** Any creator, for the collaborator typeahead (public name only). */
export interface CreatorPickerItem {
  _id: string
  name: string
}

/** One prefilled collaborator credit when editing an existing comic. */
export interface CreditInitial {
  roles: string[]
  note: string
  creatorId: string
  creatorName: string
  name: string
}

export interface BookIntakeInitial {
  updateId: string
  title: string
  slug: string
  creatorId: string | null
  genres: string[]
  format: string
  maturityRating: string
  coverIsMature: boolean
  status: string
  issueCount: string
  shortDescription: string
  description: string
  cover: SanityImage | null
  coverAlt: string
  previewUrl: string
  creatorRoles: string[]
  credits: CreditInitial[]
  links: { kind: string; label: string; url: string; endDate: string }[]
  videos: { left: string; right: string }[]
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="border-primary/40 text-primary border-b pb-2 text-sm font-black tracking-widest uppercase">
      {children}
    </h2>
  )
}

function Optional({ label }: { label: string }) {
  return <span className="text-muted-foreground ml-2 text-[0.65rem] tracking-wider normal-case">({label})</span>
}

/** Searchable picker of the user's own books; each match links to ?editing=id. */
function BookPicker({ books, copy }: { books: BookPickerItem[]; copy: BookIntakeSettings }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const matches = q ? books.filter((b) => b.title.toLowerCase().includes(q)) : books
  return (
    <div className="space-y-2">
      <label htmlFor="book-search" className={labelClass}>
        {copy.updatePrompt}
      </label>
      <input
        id="book-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={copy.updateSelectLabel}
        autoComplete="off"
        className={cn(fieldClass, 'sm:max-w-sm')}
      />
      <ul className="border-primary/20 max-h-56 divide-y divide-white/10 overflow-y-auto border">
        {matches.length === 0 ? (
          <li className="text-muted-foreground px-3 py-2 text-sm">{copy.updateNoMatchLabel}</li>
        ) : (
          matches.map((b) => (
            <li key={b._id}>
              <a
                href={`/join/comics?editing=${encodeURIComponent(b._id)}`}
                className="hover:bg-primary/10 hover:text-primary focus-visible:bg-primary/10 block px-3 py-2 text-sm focus-visible:outline-none"
              >
                {b.title}
                {b.creatorName && <span className="text-muted-foreground"> · {b.creatorName}</span>}
              </a>
            </li>
          ))
        )}
      </ul>
      <p className={hintClass}>{copy.updateSkipHint}</p>
    </div>
  )
}

/**
 * Repeatable link rows: kind + label + URL (+ end date when kind is Back). The
 * kind is auto-suggested from the URL's host but editable. Submits parallel
 * linkKind / linkLabel / linkUrl / linkEndDate arrays the action zips; the end
 * date input is always present (hidden off-Back) so the arrays stay aligned.
 */
function BookLinksField({
  copy,
  common,
  initial,
}: {
  copy: BookIntakeSettings
  common: CreatorIntakeSettings
  initial?: { kind: string; label: string; url: string; endDate: string }[]
}) {
  const [rows, setRows] = useState<
    { kind: string; label: string; url: string; endDate: string; key: number }[]
  >(() =>
    (initial && initial.length ? initial : [{ kind: '', label: '', url: 'https://www.', endDate: '' }]).map(
      (r, i) => ({ ...r, key: i }),
    ),
  )
  const addRow = () =>
    setRows((prev) => [
      ...prev,
      {
        kind: '',
        label: '',
        url: 'https://www.',
        endDate: '',
        key: prev.reduce((m, r) => Math.max(m, r.key), -1) + 1,
      },
    ])
  const removeRow = (key: number) =>
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.key !== key) : prev))
  const update = (key: number, field: 'kind' | 'label' | 'url' | 'endDate', value: string) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)))
  const onUrl = (key: number, url: string) =>
    setRows((prev) =>
      prev.map((r) => {
        if (r.key !== key) return r
        // Suggest the kind from the host, only when the creator hasn't set one.
        const kind = r.kind || linkKindForHost(url) || r.kind
        return { ...r, url, kind }
      }),
    )

  return (
    <fieldset className="space-y-3">
      <legend className={labelClass}>
        {copy.linksLabel}
        <Optional label={common.optionalLabel} />
      </legend>
      <p className={hintClass}>{copy.linksHint}</p>
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.key} className="space-y-2 border-l border-white/10 pl-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                name="linkKind"
                value={row.kind}
                onChange={(e) => update(row.key, 'kind', e.target.value)}
                aria-label={copy.linkKindPlaceholder}
                className={cn(fieldClass, 'appearance-none sm:w-40')}
              >
                <option value="">{copy.linkKindPlaceholder}</option>
                {LINK_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <input
                type="text"
                name="linkLabel"
                value={row.label}
                onChange={(e) => update(row.key, 'label', e.target.value)}
                placeholder={copy.linkLabelPlaceholder}
                aria-label={copy.linkLabelPlaceholder}
                className={cn(fieldClass, 'sm:w-1/3')}
              />
              <div className="flex gap-2 sm:flex-1">
                <input
                  type="url"
                  name="linkUrl"
                  value={row.url}
                  onChange={(e) => onUrl(row.key, e.target.value)}
                  placeholder={common.workUrlPlaceholder}
                  aria-label={copy.linksLabel}
                  className={cn(fieldClass, 'flex-1')}
                />
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(row.key)}
                    aria-label={common.workRemoveLabel}
                    className="text-muted-foreground hover:text-primary focus-visible:ring-ring shrink-0 px-2 focus-visible:ring-2 focus-visible:outline-none"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
            {/* Always present so the parallel arrays align; a real date field for
                Back, hidden otherwise. */}
            {row.kind === 'Back' ? (
              <label className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground tracking-widest uppercase">
                  {copy.linkEndDateLabel}
                </span>
                <input
                  type="date"
                  name="linkEndDate"
                  value={row.endDate}
                  onChange={(e) => update(row.key, 'endDate', e.target.value)}
                  className={cn(fieldClass, 'sm:w-auto')}
                />
              </label>
            ) : (
              <input type="hidden" name="linkEndDate" value={row.endDate} />
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={addRow}
        className="text-primary focus-visible:ring-ring text-xs font-semibold tracking-widest uppercase focus-visible:ring-2 focus-visible:outline-none"
      >
        + {common.workAddLabel}
      </button>
    </fieldset>
  )
}

/**
 * Collaborator credits. Each row is a set of role checkboxes plus one person —
 * picked from the creator typeahead (a linked ND Riot creator) or typed free
 * (a plain name for someone not on ND Riot). Submits parallel creditRoles /
 * creditCreatorId / creditName arrays (always one of each per row, so they
 * align) that the action zips; a linked pick wins over typed text.
 */
function CreditsField({
  copy,
  common,
  allCreators,
  initial,
}: {
  copy: BookIntakeSettings
  common: CreatorIntakeSettings
  allCreators: CreatorPickerItem[]
  initial?: CreditInitial[]
}) {
  type Row = {
    key: number
    roles: string[]
    note: string
    creatorId: string
    text: string
  }
  const [rows, setRows] = useState<Row[]>(() =>
    (initial && initial.length
      ? initial.map((c) => ({
          roles: c.roles,
          note: c.note,
          creatorId: c.creatorId,
          text: c.creatorId ? c.creatorName : c.name,
        }))
      : [{ roles: [], note: '', creatorId: '', text: '' }]
    ).map((r, i) => ({ ...r, key: i })),
  )
  // Which row's suggestion list is open (only one at a time).
  const [openKey, setOpenKey] = useState<number | null>(null)

  const nextKey = (prev: Row[]) => prev.reduce((m, r) => Math.max(m, r.key), -1) + 1
  const addRow = () =>
    setRows((prev) => [
      ...prev,
      { key: nextKey(prev), roles: [], note: '', creatorId: '', text: '' },
    ])
  const removeRow = (key: number) =>
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.key !== key) : prev))
  const patch = (key: number, next: Partial<Row>) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...next } : r)))
  const toggleRole = (key: number, role: string, on: boolean) =>
    setRows((prev) =>
      prev.map((r) =>
        r.key === key
          ? { ...r, roles: on ? [...r.roles, role] : r.roles.filter((x) => x !== role) }
          : r,
      ),
    )

  return (
    <fieldset className="space-y-3">
      <legend className={labelClass}>
        {copy.creditsLabel}
        <Optional label={common.optionalLabel} />
      </legend>
      <p className={hintClass}>{copy.creditsHint}</p>
      <div className="space-y-4">
        {rows.map((row) => {
          const q = row.text.trim().toLowerCase()
          const matches =
            openKey === row.key && !row.creatorId && q.length > 0
              ? allCreators.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 8)
              : []
          return (
            <div key={row.key} className="space-y-2 border-l border-white/10 pl-3">
              {/* Role checkboxes — multi-select, no cap. */}
              <span className="text-muted-foreground text-xs tracking-widest uppercase">
                {copy.creditRolesLabel}
              </span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {CREDIT_ROLES.map((role) => {
                  const checked = row.roles.includes(role)
                  return (
                    <label key={role} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => toggleRole(row.key, role, e.target.checked)}
                        className="size-4 accent-[var(--primary)]"
                      />
                      {role}
                    </label>
                  )
                })}
              </div>
              {/* Optional detail shown after the role(s) — e.g. "covers". */}
              <input
                type="text"
                value={row.note}
                onChange={(e) => patch(row.key, { note: e.target.value })}
                placeholder={copy.creditNotePlaceholder}
                aria-label={copy.creditNotePlaceholder}
                maxLength={80}
                className={fieldClass}
              />
              {/* Person: typeahead over creators, or a free-typed name. */}
              <div className="relative flex gap-2">
                <div className="flex-1">
                  <input
                    type="text"
                    value={row.text}
                    onChange={(e) =>
                      patch(row.key, { text: e.target.value, creatorId: '' })
                    }
                    onFocus={() => setOpenKey(row.key)}
                    onBlur={() =>
                      setOpenKey((k) => {
                        // Delay so a suggestion click (onMouseDown) lands first.
                        setTimeout(() => setOpenKey((cur) => (cur === row.key ? null : cur)), 150)
                        return k
                      })
                    }
                    placeholder={copy.creditPersonPlaceholder}
                    aria-label={copy.creditPersonPlaceholder}
                    autoComplete="off"
                    className={fieldClass}
                  />
                  {row.creatorId && (
                    <p className="text-primary mt-1 text-xs">✓ {copy.creditLinkedHint}</p>
                  )}
                  {matches.length > 0 && (
                    <ul className="border-primary/30 bg-background absolute z-10 mt-1 max-h-48 w-full divide-y divide-white/10 overflow-y-auto border">
                      {matches.map((c) => (
                        <li key={c._id}>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              patch(row.key, { creatorId: c._id, text: c.name })
                              setOpenKey(null)
                            }}
                            className="hover:bg-primary/10 hover:text-primary focus-visible:bg-primary/10 block w-full px-3 py-2 text-left text-sm focus-visible:outline-none"
                          >
                            {c.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(row.key)}
                    aria-label={common.workRemoveLabel}
                    className="text-muted-foreground hover:text-primary focus-visible:ring-ring h-9 shrink-0 px-2 focus-visible:ring-2 focus-visible:outline-none"
                  >
                    ✕
                  </button>
                )}
              </div>
              {/* Parallel arrays — always emitted so row indices line up. */}
              <input type="hidden" name="creditRoles" value={row.roles.join(',')} />
              <input type="hidden" name="creditNote" value={row.note} />
              <input type="hidden" name="creditCreatorId" value={row.creatorId} />
              <input
                type="hidden"
                name="creditName"
                value={row.creatorId ? '' : row.text.trim()}
              />
            </div>
          )
        })}
      </div>
      <button
        type="button"
        onClick={addRow}
        className="text-primary focus-visible:ring-ring text-xs font-semibold tracking-widest uppercase focus-visible:ring-2 focus-visible:outline-none"
      >
        + {copy.creditAddLabel}
      </button>
    </fieldset>
  )
}

export function BookIntakeForm({
  copy,
  common,
  reviewNotice,
  formErrors,
  creators,
  allCreators,
  books,
  initial,
}: {
  copy: BookIntakeSettings
  common: CreatorIntakeSettings
  reviewNotice: ReviewNoticeSettings
  formErrors: FormErrorsSettings
  creators: OwnedCreator[]
  allCreators: CreatorPickerItem[]
  books: BookPickerItem[]
  initial?: BookIntakeInitial
}) {
  const [state, action, pending] = useActionState(submitBook, INITIAL)
  const editing = Boolean(initial)

  const timingRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (timingRef.current) timingRef.current.value = String(Date.now())
  }, [])

  // Title + address: address auto-suggested from title (create only), URL-safe.
  const [title, setTitle] = useState(state.values?.title ?? initial?.title ?? '')
  const [slug, setSlug] = useState(state.values?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(state.values?.slug))
  const sanitizeSlug = (v: string) =>
    v.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-{2,}/g, '-')
  const onTitle = (v: string) => {
    setTitle(v)
    if (!editing && !slugTouched) setSlug(slugify(v))
  }

  const [genres, setGenres] = useState<string[]>(initial?.genres ?? [])
  const atGenreMax = genres.length >= 3
  const toggleGenre = (g: string, checked: boolean) =>
    setGenres((prev) => (checked ? [...prev, g] : prev.filter((x) => x !== g)))

  // Format controls whether "issues available" is shown.
  const [format, setFormat] = useState(initial?.format ?? '')
  const showIssues = Boolean(format) && !(SINGLE_VOLUME_FORMATS as readonly string[]).includes(format)

  const [imageError, setImageError] = useState('')
  const onImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget
    const file = input.files?.[0]
    setImageError('')
    if (!file) return
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      input.value = ''
      return setImageError(common.imageTypeError)
    }
    if (file.size > MAX_PICK_BYTES) {
      input.value = ''
      return setImageError(common.imageSizeError)
    }
    const resized = await downscaleImage(file)
    if (resized !== file) {
      const dt = new DataTransfer()
      dt.items.add(resized)
      input.files = dt.files
    }
  }

  // Required fields, top-to-bottom. (Maturity isn't required server-side, so it
  // never blocks a submit.) The creator select only flags when it's shown and
  // unpicked; the single-creator case posts a filled hidden field.
  const errorFields: FormErrorField[] = [
    { name: 'title', label: copy.titleLabel, required: true },
    { name: 'creator', label: copy.creatorLabel, required: true },
    { name: 'permission', label: formErrors.permissionLabel, required: true },
  ]
  const { formRef, onSubmit, summary, successRef } = useFormErrors({
    copy: formErrors,
    fields: errorFields,
    serverErrors: state.fieldErrors,
    serverMessage:
      state.status === 'error' && !state.fieldErrors
        ? (state.message ?? copy.errorMessage)
        : undefined,
    success: state.status === 'success',
  })

  if (state.status === 'success') {
    return (
      <div className="space-y-4">
        <p ref={successRef} role="status" className="border-primary text-foreground scroll-mt-24 border-l-2 py-2 pl-4 text-sm">
          {copy.successMessage}
        </p>
        <ReviewNotice copy={reviewNotice} variant="full" />
      </div>
    )
  }

  const errors = state.fieldErrors ?? {}
  const values = state.values
  const text = (field: keyof NonNullable<BookIntakeState['values']>, fromInitial?: string) =>
    values?.[field] ?? fromInitial ?? ''

  return (
    <>
      {books.length > 0 && !editing && (
        <div className="border-primary/20 mb-10 border-b pb-8">
          <BookPicker books={books} copy={copy} />
        </div>
      )}

      {editing && (
        <div className="border-primary/40 mb-10 border-l-2 py-2 pl-4">
          <p className="text-sm">{copy.editingNotice.replace('{name}', initial!.title)}</p>
          <a href="/join/comics?new" className="text-primary mt-1 inline-block text-xs underline underline-offset-4">
            {copy.editingResetLabel}
          </a>
        </div>
      )}

      <form ref={formRef} action={action} onSubmit={onSubmit} encType="multipart/form-data" className="space-y-10" noValidate>
        <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
          <label htmlFor="company">Company</label>
          <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <input ref={timingRef} type="hidden" name="t" />
        {editing && <input type="hidden" name="updateId" value={initial!.updateId} />}

        {/* — What it is — */}
        <fieldset className="space-y-5">
          <SectionHeading>{copy.sectionWhat}</SectionHeading>

          <div className="space-y-1.5">
            <label htmlFor="title" className={labelClass}>
              {copy.titleLabel}
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => onTitle(e.target.value)}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              className={fieldClass}
            />
            {errors.title && (
              <p id="title-error" className="text-destructive text-xs">
                {errors.title}
              </p>
            )}
          </div>

          {!editing && (
            <div className="space-y-1.5">
              <label htmlFor="slug" className={labelClass}>
                {copy.slugLabel}
                <Optional label={common.optionalLabel} />
              </label>
              <input
                id="slug"
                name="slug"
                type="text"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                pattern="[a-z0-9-]*"
                value={slug}
                onChange={(e) => {
                  setSlug(sanitizeSlug(e.target.value))
                  setSlugTouched(true)
                }}
                className={fieldClass}
              />
              <p className={hintClass}>{copy.slugHint}</p>
            </div>
          )}

          {/* A book is gated by the creator you own. With one profile per
              account (the guardrail), that creator is known — so it's posted,
              not asked. Only a rare multi-creator account (admin-assigned) sees
              the picker. The action re-checks ownership either way. */}
          {creators.length === 1 ? (
            <div className="space-y-1.5">
              <input type="hidden" name="creator" value={creators[0]._id} />
              <p className="text-muted-foreground text-xs">
                {copy.creatorLabel}:{' '}
                <span className="text-foreground font-semibold">{creators[0].name}</span>
              </p>
              {errors.creator && <p className="text-destructive text-xs">{errors.creator}</p>}
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="creator" className={labelClass}>
                {copy.creatorLabel}
              </label>
              <select
                id="creator"
                name="creator"
                required
                defaultValue={initial?.creatorId ?? ''}
                aria-invalid={Boolean(errors.creator)}
                className={cn(fieldClass, 'appearance-none')}
              >
                <option value="">—</option>
                {creators.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <p className={hintClass}>{copy.creatorHint}</p>
              {errors.creator && <p className="text-destructive text-xs">{errors.creator}</p>}
            </div>
          )}

          {/* Owner's own role(s) — always visible; it's about the person
              posting. Uncontrolled checkboxes (no cap), prefilled on edit. */}
          <fieldset className="space-y-2">
            <legend className={labelClass}>
              {copy.ownerRolesLabel}
              <Optional label={common.optionalLabel} />
            </legend>
            <p className={hintClass}>{copy.ownerRolesHint}</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {CREDIT_ROLES.map((role) => (
                <label key={role} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="creatorRoles"
                    value={role}
                    defaultChecked={initial?.creatorRoles?.includes(role) ?? false}
                    className="size-4 accent-[var(--primary)]"
                  />
                  {role}
                </label>
              ))}
            </div>
          </fieldset>
        </fieldset>

        {/* Collaborators — optional, collapsed unless the comic already has
            some. The whole credits editor; a linked creator shows on their own
            profile only after they confirm (noted in-row). */}
        <details className="group border-border border" open={(initial?.credits?.length ?? 0) > 0}>
          <summary className="text-primary flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-black tracking-widest uppercase">
            {copy.creditsLabel}
            <ChevronDown
              aria-hidden="true"
              className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="border-border border-t p-4">
            <CreditsField
              copy={copy}
              common={common}
              allCreators={allCreators}
              initial={initial?.credits}
            />
          </div>
        </details>

        {/* — Classification — */}
        <fieldset className="space-y-5">
          <SectionHeading>{copy.sectionClassification}</SectionHeading>

          <div className="space-y-1.5">
            <label htmlFor="format" className={labelClass}>
              {copy.formatLabel}
              <Optional label={common.optionalLabel} />
            </label>
            <select
              id="format"
              name="format"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className={cn(fieldClass, 'appearance-none')}
            >
              <option value="">—</option>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="space-y-2">
            <legend className={labelClass}>
              {copy.genresLabel}
              <Optional label={common.optionalLabel} />
            </legend>
            <p className={hintClass}>{copy.genresHint}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {GENRES.map((g) => {
                const checked = genres.includes(g)
                return (
                  <label
                    key={g}
                    className={cn('flex items-center gap-2 text-sm', !checked && atGenreMax && 'opacity-40')}
                  >
                    <input
                      type="checkbox"
                      name="genres"
                      value={g}
                      checked={checked}
                      disabled={!checked && atGenreMax}
                      onChange={(e) => toggleGenre(g, e.target.checked)}
                      className="size-4 accent-[var(--primary)]"
                    />
                    {g}
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className={labelClass}>{copy.maturityLabel}</legend>
            <div className="space-y-2">
              {MATURITY_TIERS.map((m) => (
                <label key={m} className="flex items-start gap-2 text-sm">
                  <input
                    type="radio"
                    name="maturityRating"
                    value={m}
                    defaultChecked={initial?.maturityRating === m}
                    className="mt-0.5 size-4 accent-[var(--primary)]"
                  />
                  <span>
                    <span className="font-semibold">{MATURITY_TIER_LABELS[m]}</span>
                    <span className="text-muted-foreground"> — {MATURITY_TIER_DESCRIPTIONS[m]}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className={hintClass}>{copy.maturityHint}</p>
            {errors.maturityRating && (
              <p className="text-destructive text-xs">{errors.maturityRating}</p>
            )}
            {/* The one rule creators must read before uploading (§3, not appealable). */}
            <p className="text-muted-foreground border-border mt-2 border-l-2 pl-3 text-xs leading-relaxed">
              {reviewNotice.apparentMinorRule}
            </p>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className={labelClass}>
              {copy.statusLabel}
              <Optional label={common.optionalLabel} />
            </legend>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="status"
                  value=""
                  defaultChecked={!initial?.status}
                  className="size-4 accent-[var(--primary)]"
                />
                {copy.statusSkipLabel}
              </label>
              {STATUSES.map((s) => (
                <label key={s} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="status"
                    value={s}
                    defaultChecked={initial?.status === s}
                    className="size-4 accent-[var(--primary)]"
                  />
                  {s}
                </label>
              ))}
            </div>
          </fieldset>

          {showIssues && (
            <div className="space-y-1.5">
              <label htmlFor="issueCount" className={labelClass}>
                {copy.issueCountLabel}
                <Optional label={common.optionalLabel} />
              </label>
              <input
                id="issueCount"
                name="issueCount"
                type="number"
                min={1}
                step={1}
                defaultValue={text('issueCount', initial?.issueCount)}
                className={cn(fieldClass, 'sm:w-32')}
              />
              <p className={hintClass}>{copy.issueCountHint}</p>
            </div>
          )}
        </fieldset>

        {/* — Words — */}
        <fieldset className="space-y-5">
          <SectionHeading>{copy.sectionWords}</SectionHeading>

          <div className="space-y-1.5">
            <label htmlFor="shortDescription" className={labelClass}>
              {copy.shortDescLabel}
              <Optional label={common.optionalLabel} />
            </label>
            <textarea
              id="shortDescription"
              name="shortDescription"
              rows={2}
              maxLength={400}
              defaultValue={text('shortDescription', initial?.shortDescription)}
              className={cn(fieldClass, 'resize-y')}
            />
            <p className={hintClass}>{copy.shortDescHint}</p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="description" className={labelClass}>
              {copy.fullDescLabel}
              <Optional label={common.optionalLabel} />
            </label>
            <textarea
              id="description"
              name="description"
              rows={6}
              maxLength={20000}
              defaultValue={text('description', initial?.description)}
              className={cn(fieldClass, 'resize-y')}
            />
            <p className={hintClass}>{copy.fullDescHint}</p>
          </div>
        </fieldset>

        {/* — Cover — */}
        <fieldset className="space-y-5">
          <SectionHeading>{copy.sectionCover}</SectionHeading>

          <div className="space-y-1.5">
            <label htmlFor="cover" className={labelClass}>
              {copy.coverLabel}
              <Optional label={common.optionalLabel} />
            </label>
            {initial?.cover && (
              <div className="mb-2 flex items-center gap-3">
                <Image
                  src={urlFor(initial.cover).width(160).url()}
                  alt=""
                  width={64}
                  height={96}
                  className="h-24 w-16 shrink-0 object-cover"
                />
                <p className={hintClass}>{common.photoCurrentHint}</p>
              </div>
            )}
            <input
              id="cover"
              name="cover"
              type="file"
              accept="image/*"
              onChange={onImagePick}
              className={cn(fieldClass, 'file:mr-3 file:border-0 file:bg-transparent file:text-xs file:uppercase file:text-primary')}
            />
            {imageError && <p className="text-destructive text-xs">{imageError}</p>}
            <p className={hintClass}>{copy.coverHint}</p>
            <p className={hintClass}>{reviewNotice.csamUploadNotice}</p>
            <label className="mt-2 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="coverIsMature"
                value="yes"
                defaultChecked={initial?.coverIsMature}
                className="mt-0.5 size-4 accent-[var(--primary)]"
              />
              <span>
                <span className="font-semibold">{copy.coverMatureLabel}</span>
                <span className="text-muted-foreground"> — {copy.coverMatureHint}</span>
              </span>
            </label>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="coverAlt" className={labelClass}>
              {copy.coverAltLabel}
              <Optional label={common.optionalLabel} />
            </label>
            <input
              id="coverAlt"
              name="coverAlt"
              type="text"
              defaultValue={text('coverAlt', initial?.coverAlt)}
              className={fieldClass}
            />
            <p className={hintClass}>{copy.coverAltHint}</p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="previewUrl" className={labelClass}>
              {copy.previewUrlLabel}
              <Optional label={common.optionalLabel} />
            </label>
            <input
              id="previewUrl"
              name="previewUrl"
              type="url"
              defaultValue={text('previewUrl', initial?.previewUrl) || 'https://www.'}
              className={fieldClass}
            />
            <p className={hintClass}>{copy.previewUrlHint}</p>
          </div>
        </fieldset>

        {/* — Where to find it — */}
        <fieldset className="space-y-5">
          <SectionHeading>{copy.sectionFind}</SectionHeading>
          <BookLinksField copy={copy} common={common} initial={initial?.links} />
        </fieldset>

        {/* Videos — optional (YouTube trailers/interviews/readings). Collapsed by
            default so it never clutters the required fields; label + URL per row,
            shown as lightbox thumbnails on the comic's page. Opens automatically
            when editing a comic that already has some. */}
        <details
          className="group border-border border"
          open={(initial?.videos?.length ?? 0) > 0}
        >
          <summary className="text-primary flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-black tracking-widest uppercase">
            {copy.videosLabel}
            <ChevronDown
              aria-hidden="true"
              className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="border-border border-t p-4">
            <PairedRowsField
              legend={copy.videosLabel}
              hideLegend
              hint={copy.videosHint}
              optionalLabel={common.optionalLabel}
              leftName="videoTitle"
              leftPlaceholder={copy.videoTitlePlaceholder}
              rightName="videoUrl"
              rightPlaceholder={copy.videoUrlPlaceholder}
              rightDefault="https://"
              addLabel={copy.videoAddLabel}
              removeLabel={common.workRemoveLabel}
              initial={initial?.videos}
            />
          </div>
        </details>

        {/* — Permission — */}
        <fieldset className="space-y-5">
          <SectionHeading>{copy.sectionPermission}</SectionHeading>

          <div className="space-y-1.5">
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                name="permission"
                value="yes"
                required
                aria-invalid={Boolean(errors.permission)}
                className="mt-0.5 size-4 accent-[var(--primary)]"
              />
              <span>{copy.permissionStatement}</span>
            </label>
            {errors.permission && <p className="text-destructive text-xs">{errors.permission}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="anythingElse" className={labelClass}>
              {copy.anythingElseLabel}
              <Optional label={common.optionalLabel} />
            </label>
            <textarea
              id="anythingElse"
              name="anythingElse"
              rows={3}
              defaultValue={text('anythingElse')}
              className={cn(fieldClass, 'resize-y')}
            />
          </div>
        </fieldset>

        <ReviewNotice copy={reviewNotice} variant="compact" />

        <Button type="submit" size="lg" disabled={pending} className="font-black tracking-wide uppercase">
          {pending && <Spinner />}
          {copy.submitLabel}
        </Button>

        {summary}
      </form>
    </>
  )
}
