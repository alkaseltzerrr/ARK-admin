import type { FormEvent } from 'react'

type PaperStatus = 'published' | 'archived' | 'draft'

type CreatePaperForm = {
  title: string
  authors: string
  year: string
  university: string
  keywords: string
  abstract: string
  status: PaperStatus
  thumbnail_url: string
  pdf_link: string
  images_json: string
}

type UpdatePaperForm = {
  id: string
  title: string
  authors: string
  year: string
  university: string
  keywords: string
  abstract: string
  status: '' | PaperStatus
  thumbnail_url: string
  pdf_link: string
  images_json: string
}

type PapersModuleProps = {
  inputClass: string
  textareaClass: string
  buttonClass: string
  secondaryButtonClass: string
  isBusy: boolean
  busyAction: string | null
  createForm: CreatePaperForm
  updateForm: UpdatePaperForm
  deletePaperId: string
  onCreateFormChange: (next: CreatePaperForm) => void
  onUpdateFormChange: (next: UpdatePaperForm) => void
  onDeletePaperIdChange: (value: string) => void
  onCreatePdfFileChange: (file: File | null) => void
  onUpdatePdfFileChange: (file: File | null) => void
  onCreateSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onUpdateSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onDeleteSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
}

function PapersModule({
  inputClass,
  textareaClass,
  buttonClass,
  secondaryButtonClass,
  isBusy,
  busyAction,
  createForm,
  updateForm,
  deletePaperId,
  onCreateFormChange,
  onUpdateFormChange,
  onDeletePaperIdChange,
  onCreatePdfFileChange,
  onUpdatePdfFileChange,
  onCreateSubmit,
  onUpdateSubmit,
  onDeleteSubmit,
}: PapersModuleProps) {
  return (
    <div className="route-grid">
      <article className="panel">
        <h2 className="display-title section-title">Add New Project Record</h2>
        <p className="section-subtitle">Enter project details, publication settings, and files in one guided form.</p>

        <form className="form-grid" onSubmit={onCreateSubmit}>
          <section className="panel-soft section-block">
            <h3>Basic Details</h3>
            <input
              className={inputClass}
              value={createForm.title}
              onChange={(event) => onCreateFormChange({ ...createForm, title: event.target.value })}
              placeholder="Title"
              required
            />
            <input
              className={inputClass}
              value={createForm.authors}
              onChange={(event) => onCreateFormChange({ ...createForm, authors: event.target.value })}
              placeholder="Authors (comma separated)"
              required
            />
            <input
              className={inputClass}
              value={createForm.university}
              onChange={(event) => onCreateFormChange({ ...createForm, university: event.target.value })}
              placeholder="University"
              required
            />
          </section>

          <section className="panel-soft section-block">
            <h3>Publication Details</h3>
            <div className="split-2">
              <input
                className={inputClass}
                value={createForm.year}
                onChange={(event) => onCreateFormChange({ ...createForm, year: event.target.value })}
                placeholder="Year"
                required
              />
              <select
                className={inputClass}
                value={createForm.status}
                onChange={(event) => onCreateFormChange({ ...createForm, status: event.target.value as PaperStatus })}
              >
                <option value="draft">draft</option>
                <option value="published">published</option>
                <option value="archived">archived</option>
              </select>
            </div>
            <input
              className={inputClass}
              value={createForm.keywords}
              onChange={(event) => onCreateFormChange({ ...createForm, keywords: event.target.value })}
              placeholder="Keywords (comma separated)"
              required
            />
            <textarea
              className={textareaClass}
              value={createForm.abstract}
              onChange={(event) => onCreateFormChange({ ...createForm, abstract: event.target.value })}
              placeholder="Abstract (min 50 characters)"
              required
            />
          </section>

          <section className="panel-soft section-block">
            <h3>Files & Images</h3>
            <input
              className={inputClass}
              value={createForm.thumbnail_url}
              onChange={(event) => onCreateFormChange({ ...createForm, thumbnail_url: event.target.value })}
              placeholder="Thumbnail URL (optional)"
            />
            <input
              className={inputClass}
              value={createForm.pdf_link}
              onChange={(event) => onCreateFormChange({ ...createForm, pdf_link: event.target.value })}
              placeholder="PDF URL (optional if file uploaded)"
            />
            <label className="field-stack">
              <span>Upload PDF file</span>
              <input
                className={inputClass}
                type="file"
                accept="application/pdf"
                onChange={(event) => onCreatePdfFileChange(event.target.files?.[0] ?? null)}
              />
            </label>
            <textarea
              className={textareaClass}
              value={createForm.images_json}
              onChange={(event) => onCreateFormChange({ ...createForm, images_json: event.target.value })}
              placeholder={'Images JSON (optional), e.g. [{"url":"https://...","caption":"Front","order":0}]'}
            />
          </section>

          <button className={buttonClass} disabled={isBusy} type="submit">
            {busyAction === 'POST /api/papers' ? 'Saving...' : 'Save project record'}
          </button>
        </form>
      </article>

      <article className="panel">
        <h2 className="display-title section-title">Update or Archive Record</h2>
        <p className="section-subtitle">Edit specific fields or archive an outdated record when it is no longer active.</p>

        <form className="form-grid panel-soft" onSubmit={onUpdateSubmit}>
          <h3>Edit record details</h3>
          <input
            className={inputClass}
            value={updateForm.id}
            onChange={(event) => onUpdateFormChange({ ...updateForm, id: event.target.value })}
            placeholder="Paper ID"
            required
          />
          <input
            className={inputClass}
            value={updateForm.title}
            onChange={(event) => onUpdateFormChange({ ...updateForm, title: event.target.value })}
            placeholder="Title (optional)"
          />
          <input
            className={inputClass}
            value={updateForm.authors}
            onChange={(event) => onUpdateFormChange({ ...updateForm, authors: event.target.value })}
            placeholder="Authors (comma separated, optional)"
          />
          <div className="split-2">
            <input
              className={inputClass}
              value={updateForm.year}
              onChange={(event) => onUpdateFormChange({ ...updateForm, year: event.target.value })}
              placeholder="Year"
            />
            <select
              className={inputClass}
              value={updateForm.status}
              onChange={(event) => onUpdateFormChange({ ...updateForm, status: event.target.value as '' | PaperStatus })}
            >
              <option value="">Status (no change)</option>
              <option value="draft">draft</option>
              <option value="published">published</option>
              <option value="archived">archived</option>
            </select>
          </div>
          <input
            className={inputClass}
            value={updateForm.university}
            onChange={(event) => onUpdateFormChange({ ...updateForm, university: event.target.value })}
            placeholder="University"
          />
          <input
            className={inputClass}
            value={updateForm.keywords}
            onChange={(event) => onUpdateFormChange({ ...updateForm, keywords: event.target.value })}
            placeholder="Keywords (comma separated)"
          />
          <textarea
            className={textareaClass}
            value={updateForm.abstract}
            onChange={(event) => onUpdateFormChange({ ...updateForm, abstract: event.target.value })}
            placeholder="Abstract"
          />
          <input
            className={inputClass}
            value={updateForm.thumbnail_url}
            onChange={(event) => onUpdateFormChange({ ...updateForm, thumbnail_url: event.target.value })}
            placeholder="Thumbnail URL"
          />
          <input
            className={inputClass}
            value={updateForm.pdf_link}
            onChange={(event) => onUpdateFormChange({ ...updateForm, pdf_link: event.target.value })}
            placeholder="PDF URL"
          />
          <label className="field-stack">
            <span>PDF upload (replace)</span>
            <input
              className={inputClass}
              type="file"
              accept="application/pdf"
              onChange={(event) => onUpdatePdfFileChange(event.target.files?.[0] ?? null)}
            />
          </label>
          <textarea
            className={textareaClass}
            value={updateForm.images_json}
            onChange={(event) => onUpdateFormChange({ ...updateForm, images_json: event.target.value })}
            placeholder="Images JSON"
          />
          <button className={buttonClass} disabled={isBusy} type="submit">
            {busyAction === 'PUT /api/papers/:id' ? 'Updating...' : 'Save changes'}
          </button>
        </form>

        <form className="form-grid panel-soft" onSubmit={onDeleteSubmit}>
          <h3>Archive record</h3>
          <input
            className={inputClass}
            value={deletePaperId}
            onChange={(event) => onDeletePaperIdChange(event.target.value)}
            placeholder="Paper ID"
            required
          />
          <button className={secondaryButtonClass} disabled={isBusy} type="submit">
            {busyAction === 'DELETE /api/papers/:id' ? 'Archiving...' : 'Archive record'}
          </button>
        </form>
      </article>
    </div>
  )
}

export default PapersModule
