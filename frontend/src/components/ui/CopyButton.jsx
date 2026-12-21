import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import Button from './Button'
import { copyToClipboard } from '../../lib/utils'
import { useToast } from '../../context/ToastContext'

export default function CopyButton({
  value,
  label = 'Copy',
  variant = 'secondary',
  size = 'sm',
  className = '',
  showLabel = true,
  onCopied,
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  const toast = useToast()

  useEffect(() => () => clearTimeout(timer.current), [])

  const handleCopy = async () => {
    try {
      await copyToClipboard(value)
      setCopied(true)
      toast.success('Link copied to clipboard')
      onCopied?.()
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Could not copy automatically. Please select and copy the link.')
    }
  }

  return (
    <Button
      variant={copied ? 'secondary' : variant}
      size={showLabel ? size : 'icon'}
      onClick={handleCopy}
      className={className}
      title="Copy link"
      aria-label={showLabel ? undefined : 'Copy link'}
    >
      {copied ? (
        <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" aria-hidden="true" />
      )}
      {showLabel && <span>{copied ? 'Copied' : label}</span>}
    </Button>
  )
}
