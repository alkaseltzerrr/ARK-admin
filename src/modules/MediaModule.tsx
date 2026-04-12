import type { FormEvent } from 'react'

type MediaModuleProps = {
  inputClass: string
  textareaClass: string
  buttonClass: string
  secondaryButtonClass: string
  isBusy: boolean
  busyAction: string | null
  thumbnailPaperId: string
  imagesPaperId: string
  imageStartOrder: string
  imageCaptions: string
  removeImagePaperId: string
  removeImageUrl: string
  reorderPaperId: string
  orderedUrls: string
  onThumbnailPaperIdChange: (value: string) => void
  onImagesPaperIdChange: (value: string) => void
  onImageStartOrderChange: (value: string) => void
  onImageCaptionsChange: (value: string) => void
  onRemoveImagePaperIdChange: (value: string) => void
  onRemoveImageUrlChange: (value: string) => void
  onReorderPaperIdChange: (value: string) => void
  onOrderedUrlsChange: (value: string) => void
  onThumbnailFileChange: (file: File | null) => void
  onImageFilesChange: (files: File[]) => void
  onUploadThumbnailSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onUploadImagesSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onRemoveImageSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onReorderImagesSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
}

function MediaModule({
  inputClass,
  textareaClass,
  buttonClass,
  secondaryButtonClass,
  isBusy,
  busyAction,
  thumbnailPaperId,
  imagesPaperId,
  imageStartOrder,
  imageCaptions,
  removeImagePaperId,
  removeImageUrl,
  reorderPaperId,
  orderedUrls,
  onThumbnailPaperIdChange,
  onImagesPaperIdChange,
  onImageStartOrderChange,
  onImageCaptionsChange,
  onRemoveImagePaperIdChange,
  onRemoveImageUrlChange,
  onReorderPaperIdChange,
  onOrderedUrlsChange,
  onThumbnailFileChange,
  onImageFilesChange,
  onUploadThumbnailSubmit,
  onUploadImagesSubmit,
  onRemoveImageSubmit,
  onReorderImagesSubmit,
}: MediaModuleProps) {
  return (
    <div className="route-stack">
      <article className="panel">
        <h2 className="display-title section-title">Media Manager</h2>
        <p className="section-subtitle">Upload, remove, and organize images shown in project pages.</p>

        <div className="route-grid">
          <form className="form-grid panel-soft" onSubmit={onUploadThumbnailSubmit}>
            <h3>Set cover image</h3>
            <p className="inline-note">Choose the main image shown in list and preview cards.</p>
            <input
              className={inputClass}
              value={thumbnailPaperId}
              onChange={(event) => onThumbnailPaperIdChange(event.target.value)}
              placeholder="Paper ID"
              required
            />
            <input
              className={inputClass}
              type="file"
              accept="image/*"
              onChange={(event) => onThumbnailFileChange(event.target.files?.[0] ?? null)}
            />
            <button className={buttonClass} disabled={isBusy} type="submit">
              {busyAction === 'POST /api/papers/:id/thumbnail' ? 'Uploading...' : 'Save cover image'}
            </button>
          </form>

          <form className="form-grid panel-soft" onSubmit={onUploadImagesSubmit}>
            <h3>Add gallery images</h3>
            <p className="inline-note">Upload multiple images and add optional caption lines in matching order.</p>
            <input
              className={inputClass}
              value={imagesPaperId}
              onChange={(event) => onImagesPaperIdChange(event.target.value)}
              placeholder="Paper ID"
              required
            />
            <input
              className={inputClass}
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => onImageFilesChange(Array.from(event.target.files ?? []))}
            />
            <input
              className={inputClass}
              value={imageStartOrder}
              onChange={(event) => onImageStartOrderChange(event.target.value)}
              placeholder="Start order (default 0)"
            />
            <textarea
              className={textareaClass}
              value={imageCaptions}
              onChange={(event) => onImageCaptionsChange(event.target.value)}
              placeholder="Optional captions, one line per file"
            />
            <button className={buttonClass} disabled={isBusy} type="submit">
              {busyAction === 'POST /api/papers/:id/images' ? 'Uploading...' : 'Save gallery images'}
            </button>
          </form>

          <form className="form-grid panel-soft" onSubmit={onRemoveImageSubmit}>
            <h3>Remove single image</h3>
            <p className="inline-note">Remove one image using its exact URL.</p>
            <input
              className={inputClass}
              value={removeImagePaperId}
              onChange={(event) => onRemoveImagePaperIdChange(event.target.value)}
              placeholder="Paper ID"
              required
            />
            <input
              className={inputClass}
              value={removeImageUrl}
              onChange={(event) => onRemoveImageUrlChange(event.target.value)}
              placeholder="Exact image URL to remove"
              required
            />
            <button className={secondaryButtonClass} disabled={isBusy} type="submit">
              {busyAction === 'DELETE /api/papers/:id/images' ? 'Removing...' : 'Remove image'}
            </button>
          </form>

          <form className="form-grid panel-soft" onSubmit={onReorderImagesSubmit}>
            <h3>Reorder gallery</h3>
            <p className="inline-note">Paste URLs in display order. First line appears first in gallery.</p>
            <input
              className={inputClass}
              value={reorderPaperId}
              onChange={(event) => onReorderPaperIdChange(event.target.value)}
              placeholder="Paper ID"
              required
            />
            <textarea
              className={textareaClass}
              value={orderedUrls}
              onChange={(event) => onOrderedUrlsChange(event.target.value)}
              placeholder="Image URLs in desired order, one URL per line"
              required
            />
            <button className={buttonClass} disabled={isBusy} type="submit">
              {busyAction === 'PUT /api/papers/:id/images/order' ? 'Saving...' : 'Save gallery order'}
            </button>
          </form>
        </div>
      </article>
    </div>
  )
}

export default MediaModule
