import { AlertTriangle } from 'lucide-react'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import { getHostname, getShortUrl, truncateMiddle } from '../../lib/utils'

export default function DeleteUrlDialog({ url, open, onClose, onConfirm, loading = false }) {
  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title="Delete this link?"
      description="The short link will stop redirecting immediately."
      icon={AlertTriangle}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            Delete link
          </Button>
        </>
      }
    >
      {url && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <p className="font-mono text-sm font-semibold text-brand-700">{getShortUrl(url.shortCode)}</p>
          <p className="mt-1 truncate text-xs text-slate-500" title={url.originalUrl}>
            {truncateMiddle(getHostname(url.originalUrl), 50)} · {truncateMiddle(url.originalUrl, 60)}
          </p>
        </div>
      )}
      <p className="mt-3 text-sm leading-6 text-slate-500">
        This removes the link and its cached redirect. This action cannot be undone.
      </p>
    </Modal>
  )
}
