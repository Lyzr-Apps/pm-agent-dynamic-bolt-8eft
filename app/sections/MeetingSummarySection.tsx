'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { HiOutlineDocumentText, HiOutlineSparkles, HiOutlineChevronDown, HiOutlineChevronUp, HiOutlineCheckCircle, HiOutlineExclamationTriangle, HiOutlineFlag, HiOutlineArrowRight, HiOutlinePaperAirplane } from 'react-icons/hi2'

// Types
interface ManagerResponse {
  request_type?: string
  content?: {
    subject?: string
    body?: string
    summary?: string
    detail_sections?: Array<{ section_title?: string; content?: string }>
    talking_points?: string[]
    tone?: string
  }
  thread_context?: {
    threads_analyzed_count?: number
    key_points?: string[]
    overall_sentiment?: string
  }
  roadmap_flags?: Array<{
    type?: string
    severity?: string
    description?: string
    recommended_action?: string
  }>
  action_items?: Array<{
    action?: string
    owner?: string
    deadline?: string
    status?: string
  }>
  recommended_next_steps?: string[]
  overall_risk_level?: string
}

interface MeetingSummarySectionProps {
  managerResponse: ManagerResponse | null
  isLoading: boolean
  loadingMessage: string
  onCallManager: (message: string, loadingMsg: string) => Promise<void>
  onNavigate: (section: string) => void
  sampleMode: boolean
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

const SAMPLE_NOTES = `Sprint Planning Meeting - March 2026

Attendees: Sarah, Marcus, Lisa, Alex, Dev Team

Agenda:
1. Sprint retrospective review
2. Q2 roadmap alignment
3. API integration status
4. Feature flag rollout plan

Discussion:
- Sarah presented the Q2 roadmap changes. Backend migration timeline slipped by 2 weeks.
- Marcus raised concerns about the third-party API vendor SLA. No confirmation yet for Q3.
- Lisa shared updated stakeholder metrics. Dashboard engagement up 15%.
- Alex proposed a phased rollout for new features: Phase 1 at 10%, Phase 2 at 50%.
- Team agreed to improve PR review turnaround time. Target: 24-hour SLA.

Decisions:
- Approve phased rollout plan
- Escalate vendor SLA issue to leadership
- Defer analytics requirements to next sprint

Action Items:
- Sarah: Update roadmap timeline by Friday
- Marcus: Schedule vendor review meeting this week
- Alex: Create feature flag configuration by EOD Wednesday
- Lisa: Prepare stakeholder presentation update`

export default function MeetingSummarySection({ managerResponse, isLoading, loadingMessage, onCallManager, onNavigate, sampleMode }: MeetingSummarySectionProps) {
  const [meetingNotes, setMeetingNotes] = useState('')
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({ summary: true, decisions: true, actions: true, flags: true, steps: true })

  const toggleSection = (key: string) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleSummarize = async () => {
    if (!meetingNotes.trim()) return
    await onCallManager(
      `Summarize the following meeting notes and extract action items, decisions, and roadmap flags: ${meetingNotes}`,
      'Analyzing meeting notes...'
    )
  }

  const handleLoadSample = () => {
    setMeetingNotes(SAMPLE_NOTES)
  }

  const flags = Array.isArray(managerResponse?.roadmap_flags) ? managerResponse.roadmap_flags : []
  const actionItems = Array.isArray(managerResponse?.action_items) ? managerResponse.action_items : []
  const nextSteps = Array.isArray(managerResponse?.recommended_next_steps) ? managerResponse.recommended_next_steps : []
  const detailSections = Array.isArray(managerResponse?.content?.detail_sections) ? managerResponse.content.detail_sections : []
  const hasResponse = managerResponse !== null

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Input Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlineDocumentText className="h-5 w-5" />Meeting Notes
          </CardTitle>
          <p className="text-sm text-muted-foreground">Paste your meeting notes or transcript below to generate a structured summary with action items and roadmap flags.</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Paste your meeting notes here..."
            value={meetingNotes}
            onChange={(e) => setMeetingNotes(e.target.value)}
            rows={8}
            className="text-sm"
          />
          <div className="flex items-center gap-3">
            <Button onClick={handleSummarize} disabled={isLoading || !meetingNotes.trim()} className="gap-2">
              {isLoading ? (
                <>
                  <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  Summarizing...
                </>
              ) : (
                <>
                  <HiOutlineSparkles className="h-4 w-4" />Summarize Meeting
                </>
              )}
            </Button>
            {sampleMode && !meetingNotes && (
              <Button variant="ghost" size="sm" onClick={handleLoadSample} className="text-xs">Load sample notes</Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="py-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium text-blue-700">{loadingMessage || 'Processing...'}</p>
            </div>
            <div className="space-y-3">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-20 w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Summary Output */}
      {hasResponse && !isLoading && (
        <div className="space-y-4">
          {/* Summary Card */}
          {managerResponse?.content?.summary && (
            <Collapsible open={expandedSections.summary} onOpenChange={() => toggleSection('summary')}>
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="pb-3 cursor-pointer hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold">Summary</CardTitle>
                      {expandedSections.summary ? <HiOutlineChevronUp className="h-4 w-4" /> : <HiOutlineChevronDown className="h-4 w-4" />}
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="text-sm text-muted-foreground leading-relaxed">{renderMarkdown(managerResponse.content.summary)}</div>
                    {managerResponse.overall_risk_level && (
                      <div className="mt-3">
                        <Badge variant={managerResponse.overall_risk_level.toLowerCase() === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                          Risk: {managerResponse.overall_risk_level}
                        </Badge>
                      </div>
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )}

          {/* Detail Sections */}
          {detailSections.length > 0 && (
            <Collapsible open={expandedSections.decisions} onOpenChange={() => toggleSection('decisions')}>
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="pb-3 cursor-pointer hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold">Decisions & Details</CardTitle>
                      {expandedSections.decisions ? <HiOutlineChevronUp className="h-4 w-4" /> : <HiOutlineChevronDown className="h-4 w-4" />}
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0 space-y-3">
                    {detailSections.map((sec, i) => (
                      <div key={i} className="p-3 rounded-lg bg-muted/50">
                        <h4 className="text-sm font-semibold mb-1">{sec.section_title ?? `Section ${i + 1}`}</h4>
                        <div className="text-sm text-muted-foreground">{renderMarkdown(sec.content ?? '')}</div>
                      </div>
                    ))}
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )}

          {/* Action Items */}
          {actionItems.length > 0 && (
            <Collapsible open={expandedSections.actions} onOpenChange={() => toggleSection('actions')}>
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="pb-3 cursor-pointer hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <HiOutlineCheckCircle className="h-5 w-5 text-green-500" />Action Items
                        <Badge variant="secondary" className="text-xs ml-1">{actionItems.length}</Badge>
                      </CardTitle>
                      {expandedSections.actions ? <HiOutlineChevronUp className="h-4 w-4" /> : <HiOutlineChevronDown className="h-4 w-4" />}
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      {actionItems.map((item, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg border bg-card">
                          <HiOutlineCheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{item.action ?? ''}</p>
                            <div className="flex flex-wrap items-center gap-3 mt-1">
                              {item.owner && <span className="text-xs text-muted-foreground">Owner: <span className="font-medium text-foreground">{item.owner}</span></span>}
                              {item.deadline && <span className="text-xs text-muted-foreground">Deadline: <span className="font-medium text-foreground">{item.deadline}</span></span>}
                              {item.status && <Badge variant="secondary" className="text-[10px]">{item.status}</Badge>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )}

          {/* Roadmap Flags */}
          {flags.length > 0 && (
            <Collapsible open={expandedSections.flags} onOpenChange={() => toggleSection('flags')}>
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="pb-3 cursor-pointer hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <HiOutlineFlag className="h-5 w-5 text-amber-500" />Roadmap Flags
                        <Badge variant="secondary" className="text-xs ml-1">{flags.length}</Badge>
                      </CardTitle>
                      {expandedSections.flags ? <HiOutlineChevronUp className="h-4 w-4" /> : <HiOutlineChevronDown className="h-4 w-4" />}
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      {flags.map((flag, i) => (
                        <div key={i} className={`rounded-lg border p-3 ${flag.severity?.toLowerCase() === 'high' ? 'bg-red-50 border-red-200' : flag.severity?.toLowerCase() === 'medium' ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}`}>
                          <div className="flex items-center gap-2 mb-1">
                            <HiOutlineExclamationTriangle className="h-4 w-4 flex-shrink-0" />
                            <span className="text-sm font-semibold">{flag.type ?? 'Flag'}</span>
                            <Badge variant="outline" className="text-[10px] ml-auto px-1.5 py-0">{flag.severity ?? '-'}</Badge>
                          </div>
                          <p className="text-sm">{flag.description ?? ''}</p>
                          {flag.recommended_action && (
                            <p className="text-xs mt-2 opacity-80 flex items-center gap-1">
                              <HiOutlineArrowRight className="h-3 w-3" />{flag.recommended_action}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )}

          {/* Next Steps */}
          {nextSteps.length > 0 && (
            <Collapsible open={expandedSections.steps} onOpenChange={() => toggleSection('steps')}>
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="pb-3 cursor-pointer hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold">Recommended Next Steps</CardTitle>
                      {expandedSections.steps ? <HiOutlineChevronUp className="h-4 w-4" /> : <HiOutlineChevronDown className="h-4 w-4" />}
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <ul className="space-y-2">
                      {nextSteps.map((ns, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="h-2 w-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />{ns}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )}

          {/* Send Summary via Email */}
          <div className="flex justify-end">
            <Button variant="secondary" onClick={() => onNavigate('review')} className="gap-2">
              <HiOutlinePaperAirplane className="h-4 w-4" />Send Summary via Email
            </Button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!hasResponse && !isLoading && (
        <div className="text-center py-8">
          <HiOutlineDocumentText className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Enter meeting notes above and click &quot;Summarize Meeting&quot; to generate a structured summary.</p>
        </div>
      )}
    </div>
  )
}
