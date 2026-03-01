'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { HiOutlinePaperAirplane, HiOutlineArrowPath, HiOutlineClipboardDocument, HiOutlineClock, HiOutlineExclamationTriangle, HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineChevronDown, HiOutlineChevronUp } from 'react-icons/hi2'

// Types
interface ContentData {
  subject?: string
  body?: string
  summary?: string
  detail_sections?: Array<{ section_title?: string; content?: string }>
  talking_points?: string[]
  tone?: string
}

interface ThreadContext {
  threads_analyzed_count?: number
  key_points?: string[]
  overall_sentiment?: string
}

interface RoadmapFlag {
  type?: string
  severity?: string
  description?: string
  recommended_action?: string
}

interface ActionItem {
  action?: string
  owner?: string
  deadline?: string
  status?: string
}

interface ManagerResponse {
  request_type?: string
  content?: ContentData
  thread_context?: ThreadContext
  roadmap_flags?: RoadmapFlag[]
  action_items?: ActionItem[]
  recommended_next_steps?: string[]
  overall_risk_level?: string
}

interface ReviewSectionProps {
  managerResponse: ManagerResponse | null
  isLoading: boolean
  loadingMessage: string
  onSendEmail: (recipient: string, subject: string, body: string) => Promise<void>
  onRegenerate: () => void
  onNavigate: (section: string) => void
  emailSendStatus: { type: 'success' | 'error' | 'idle'; message: string }
  emailSending: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function getSeverityColor(severity?: string): string {
  switch (severity?.toLowerCase()) {
    case 'high': return 'bg-red-100 text-red-700 border-red-200'
    case 'medium': return 'bg-amber-100 text-amber-700 border-amber-200'
    case 'low': return 'bg-blue-100 text-blue-700 border-blue-200'
    default: return 'bg-muted text-muted-foreground'
  }
}

export default function ReviewSection({ managerResponse, isLoading, loadingMessage, onSendEmail, onRegenerate, onNavigate, emailSendStatus, emailSending }: ReviewSectionProps) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [toEmail, setToEmail] = useState('')
  const [ccEmail, setCcEmail] = useState('')
  const [bccEmail, setBccEmail] = useState('')
  const [showContextPanel, setShowContextPanel] = useState(true)

  useEffect(() => {
    if (managerResponse?.content) {
      setSubject(managerResponse.content.subject ?? '')
      setBody(managerResponse.content.body ?? '')
    }
  }, [managerResponse])

  const flags = Array.isArray(managerResponse?.roadmap_flags) ? managerResponse.roadmap_flags : []
  const actionItems = Array.isArray(managerResponse?.action_items) ? managerResponse.action_items : []
  const talkingPoints = Array.isArray(managerResponse?.content?.talking_points) ? managerResponse.content.talking_points : []
  const detailSections = Array.isArray(managerResponse?.content?.detail_sections) ? managerResponse.content.detail_sections : []
  const nextSteps = Array.isArray(managerResponse?.recommended_next_steps) ? managerResponse.recommended_next_steps : []
  const keyPoints = Array.isArray(managerResponse?.thread_context?.key_points) ? managerResponse.thread_context.key_points : []

  const handleSend = async () => {
    if (!toEmail.trim() || !subject.trim() || !body.trim()) return
    await onSendEmail(toEmail, subject, body)
  }

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(body)
    }
  }

  if (isLoading) {
    return (
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="py-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-blue-700">{loadingMessage || 'Processing...'}</p>
          </div>
          <div className="space-y-3">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!managerResponse) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <HiOutlineClipboardDocument className="h-12 w-12 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Draft to Review</h3>
        <p className="text-sm text-muted-foreground max-w-md mb-4">Generate a draft or response from the Dashboard to see it here for review and editing.</p>
        <Button variant="secondary" onClick={() => onNavigate('dashboard')}>Go to Dashboard</Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Left: Draft Editor */}
      <div className="lg:col-span-3 space-y-4">
        {/* Status banner */}
        {emailSendStatus.type !== 'idle' && (
          <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm ${emailSendStatus.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {emailSendStatus.type === 'success' ? <HiOutlineCheckCircle className="h-4 w-4 flex-shrink-0" /> : <HiOutlineXCircle className="h-4 w-4 flex-shrink-0" />}
            {emailSendStatus.message}
          </div>
        )}

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Email Draft</CardTitle>
              <div className="flex items-center gap-2">
                {managerResponse?.content?.tone && <Badge variant="secondary" className="text-xs">{managerResponse.content.tone}</Badge>}
                {managerResponse?.request_type && <Badge variant="outline" className="text-xs">{managerResponse.request_type}</Badge>}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">To</Label>
                <Input placeholder="recipient@example.com" type="email" value={toEmail} onChange={(e) => setToEmail(e.target.value)} className="mt-1 h-9" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">CC</Label>
                  <Input placeholder="cc@example.com" type="email" value={ccEmail} onChange={(e) => setCcEmail(e.target.value)} className="mt-1 h-9" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">BCC</Label>
                  <Input placeholder="bcc@example.com" type="email" value={bccEmail} onChange={(e) => setBccEmail(e.target.value)} className="mt-1 h-9" />
                </div>
              </div>
            </div>
            <Separator />
            <div>
              <Label className="text-xs text-muted-foreground">Subject</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 font-medium" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Body</Label>
              <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={12} className="mt-1 text-sm leading-relaxed font-sans" />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button onClick={handleSend} disabled={emailSending || !toEmail.trim() || !subject.trim() || !body.trim()} className="gap-2">
                {emailSending ? <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" /> : <HiOutlinePaperAirplane className="h-4 w-4" />}
                {emailSending ? 'Sending...' : 'Send via Gmail'}
              </Button>
              <Button variant="secondary" onClick={() => onNavigate('reminders')} className="gap-2">
                <HiOutlineClock className="h-4 w-4" />Schedule Reminder
              </Button>
              <Button variant="ghost" onClick={onRegenerate} className="gap-2">
                <HiOutlineArrowPath className="h-4 w-4" />Regenerate
              </Button>
              <Button variant="ghost" onClick={handleCopy} className="gap-2">
                <HiOutlineClipboardDocument className="h-4 w-4" />Copy
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Detail Sections */}
        {detailSections.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Detail Sections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {detailSections.map((sec, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/50">
                  <h4 className="text-sm font-semibold mb-1">{sec.section_title ?? `Section ${i + 1}`}</h4>
                  <div className="text-sm text-muted-foreground">{renderMarkdown(sec.content ?? '')}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right: Context Panel */}
      <div className="lg:col-span-2 space-y-4">
        <Button variant="ghost" size="sm" className="lg:hidden w-full gap-2 mb-2" onClick={() => setShowContextPanel(!showContextPanel)}>
          Context Panel {showContextPanel ? <HiOutlineChevronUp className="h-4 w-4" /> : <HiOutlineChevronDown className="h-4 w-4" />}
        </Button>

        <div className={`space-y-4 ${showContextPanel ? '' : 'hidden lg:block'}`}>
          {/* Summary */}
          {managerResponse?.content?.summary && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">{renderMarkdown(managerResponse.content.summary)}</div>
              </CardContent>
            </Card>
          )}

          {/* Risk Level */}
          {managerResponse?.overall_risk_level && (
            <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium ${managerResponse.overall_risk_level.toLowerCase() === 'high' ? 'bg-red-50 text-red-700 border border-red-200' : managerResponse.overall_risk_level.toLowerCase() === 'medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
              <HiOutlineExclamationTriangle className="h-4 w-4" />
              Risk Level: {managerResponse.overall_risk_level}
            </div>
          )}

          {/* Thread Context */}
          {(managerResponse?.thread_context?.threads_analyzed_count || keyPoints.length > 0) && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Thread Context</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {managerResponse?.thread_context?.threads_analyzed_count != null && (
                  <p className="text-xs text-muted-foreground">Threads analyzed: <span className="font-semibold text-foreground">{managerResponse.thread_context.threads_analyzed_count}</span></p>
                )}
                {managerResponse?.thread_context?.overall_sentiment && (
                  <p className="text-xs text-muted-foreground">Sentiment: <Badge variant="secondary" className="text-[10px] ml-1">{managerResponse.thread_context.overall_sentiment}</Badge></p>
                )}
                {keyPoints.length > 0 && (
                  <ul className="space-y-1 mt-2">
                    {keyPoints.map((kp, i) => <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5"><span className="text-primary mt-0.5">-</span>{kp}</li>)}
                  </ul>
                )}
              </CardContent>
            </Card>
          )}

          {/* Roadmap Flags */}
          {flags.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <HiOutlineExclamationTriangle className="h-4 w-4 text-amber-500" />Roadmap Flags
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-48">
                  <div className="space-y-2">
                    {flags.map((flag, i) => (
                      <div key={i} className={`rounded-lg border p-2.5 ${getSeverityColor(flag.severity)}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold">{flag.type ?? 'Flag'}</span>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">{flag.severity ?? '-'}</Badge>
                        </div>
                        <p className="text-xs">{flag.description ?? ''}</p>
                        {flag.recommended_action && <p className="text-[10px] mt-1 opacity-80">Action: {flag.recommended_action}</p>}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {/* Action Items */}
          {actionItems.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Action Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {actionItems.map((item, i) => (
                    <div key={i} className="flex items-start gap-2 p-2 rounded-md bg-muted/50">
                      <HiOutlineCheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium">{item.action ?? ''}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {item.owner && <span className="text-[10px] text-muted-foreground">Owner: {item.owner}</span>}
                          {item.deadline && <span className="text-[10px] text-muted-foreground">Due: {item.deadline}</span>}
                          {item.status && <Badge variant="secondary" className="text-[10px] px-1 py-0">{item.status}</Badge>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Talking Points */}
          {talkingPoints.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Talking Points</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5">
                  {talkingPoints.map((tp, i) => <li key={i} className="text-xs text-muted-foreground flex items-start gap-2"><span className="text-primary font-bold">{i + 1}.</span>{tp}</li>)}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Next Steps */}
          {nextSteps.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Recommended Next Steps</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5">
                  {nextSteps.map((ns, i) => <li key={i} className="text-xs text-muted-foreground flex items-start gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />{ns}</li>)}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
