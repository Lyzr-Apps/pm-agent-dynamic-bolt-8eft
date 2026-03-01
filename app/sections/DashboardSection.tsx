'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { HiOutlineEnvelope, HiOutlineFlag, HiOutlineClock, HiOutlineSparkles, HiOutlineChatBubbleLeftRight, HiOutlineDocumentText, HiMagnifyingGlass, HiOutlineExclamationTriangle } from 'react-icons/hi2'

// Types
interface RoadmapFlag {
  type?: string
  severity?: string
  description?: string
  recommended_action?: string
}

interface Reminder {
  id: string
  recipient: string
  subject: string
  content: string
  dueDate: string
  status: 'pending' | 'sent' | 'overdue'
}

interface SampleThread {
  id: string
  sender: string
  subject: string
  snippet: string
  timestamp: string
  unread: boolean
}

interface DashboardSectionProps {
  onNavigate: (section: string) => void
  isLoading: boolean
  loadingMessage: string
  onCallManager: (message: string, loadingMsg: string) => Promise<void>
  sampleMode: boolean
  reminders: Reminder[]
  roadmapFlags: RoadmapFlag[]
}

const SAMPLE_THREADS: SampleThread[] = [
  { id: '1', sender: 'Sarah Chen', subject: 'Q2 Roadmap Review Updates', snippet: 'Hi team, following up on the timeline changes discussed in our last standup. The backend migration...', timestamp: '2h ago', unread: true },
  { id: '2', sender: 'Marcus Williams', subject: 'Re: API Integration Blockers', snippet: 'We need to address the dependency issue before the sprint ends. Can we schedule a call to...', timestamp: '4h ago', unread: true },
  { id: '3', sender: 'Lisa Park', subject: 'Stakeholder Presentation - Final Draft', snippet: 'Please review the attached deck before tomorrow morning. Key metrics on slide 7 need your...', timestamp: '6h ago', unread: false },
  { id: '4', sender: 'Dev Team', subject: 'Sprint Retro Action Items', snippet: 'Here are the action items from today\'s retrospective: 1) Improve PR review turnaround...', timestamp: '1d ago', unread: false },
  { id: '5', sender: 'Alex Rivera', subject: 'Feature Flag Rollout Plan', snippet: 'I\'ve drafted the rollout plan for the new dashboard features. Phase 1 targets 10% of users...', timestamp: '1d ago', unread: false },
]

const SAMPLE_FLAGS: RoadmapFlag[] = [
  { type: 'Timeline Slip', severity: 'high', description: 'Backend migration delayed by 2 weeks due to infrastructure dependencies', recommended_action: 'Escalate to engineering lead and adjust milestone dates' },
  { type: 'Dependency Risk', severity: 'medium', description: 'Third-party API vendor has not confirmed SLA for Q3', recommended_action: 'Schedule vendor review meeting this week' },
  { type: 'Scope Creep', severity: 'low', description: 'New analytics requirements added mid-sprint', recommended_action: 'Document in backlog and defer to next sprint' },
]

function getSeverityColor(severity?: string): string {
  switch (severity?.toLowerCase()) {
    case 'high': return 'bg-red-100 text-red-700 border-red-200'
    case 'medium': return 'bg-amber-100 text-amber-700 border-amber-200'
    case 'low': return 'bg-blue-100 text-blue-700 border-blue-200'
    default: return 'bg-muted text-muted-foreground'
  }
}

export default function DashboardSection({ onNavigate, isLoading, loadingMessage, onCallManager, sampleMode, reminders, roadmapFlags }: DashboardSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<'all' | 'flagged' | 'pending'>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogType, setDialogType] = useState<'draft' | 'response' | 'meeting'>('draft')
  const [dialogInput, setDialogInput] = useState({ topic: '', context: '', recipients: '' })

  const threads = sampleMode ? SAMPLE_THREADS : []
  const flags = sampleMode ? SAMPLE_FLAGS : (Array.isArray(roadmapFlags) ? roadmapFlags : [])
  const pendingReminders = reminders.filter(r => r.status === 'pending')

  const filteredThreads = threads.filter(t => {
    if (searchQuery && !t.subject.toLowerCase().includes(searchQuery.toLowerCase()) && !t.sender.toLowerCase().includes(searchQuery.toLowerCase())) return false
    if (activeFilter === 'flagged') return t.unread
    return true
  })

  const openDialog = (type: 'draft' | 'response' | 'meeting') => {
    setDialogType(type)
    setDialogInput({ topic: '', context: '', recipients: '' })
    setDialogOpen(true)
  }

  const handleDialogSubmit = async () => {
    setDialogOpen(false)
    let message = ''
    let loadingMsg = ''
    if (dialogType === 'draft') {
      message = `Generate a stakeholder email draft about: ${dialogInput.topic}. Context: ${dialogInput.context}. Recipients: ${dialogInput.recipients}`
      loadingMsg = 'Generating draft...'
    } else if (dialogType === 'response') {
      message = `Suggest a response for this email thread: ${dialogInput.topic}. Key points to address: ${dialogInput.context}`
      loadingMsg = 'Analyzing thread & generating response...'
    } else {
      message = `Summarize the following meeting notes and extract action items, decisions, and roadmap flags: ${dialogInput.context}`
      loadingMsg = 'Summarizing meeting...'
    }
    await onCallManager(message, loadingMsg)
    if (dialogType === 'meeting') {
      onNavigate('meeting')
    } else {
      onNavigate('review')
    }
  }

  const dialogTitles = { draft: 'Generate Email Draft', response: 'Suggest Response', meeting: 'Summarize Meeting' }
  const dialogDescriptions = { draft: 'Provide context to generate a polished stakeholder email.', response: 'Describe the thread and key points to address.', meeting: 'Paste meeting notes or describe what was discussed.' }

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => openDialog('draft')} className="gap-2" disabled={isLoading}>
          <HiOutlineSparkles className="h-4 w-4" />Generate Draft
        </Button>
        <Button variant="secondary" onClick={() => openDialog('response')} className="gap-2" disabled={isLoading}>
          <HiOutlineChatBubbleLeftRight className="h-4 w-4" />Suggest Response
        </Button>
        <Button variant="secondary" onClick={() => openDialog('meeting')} className="gap-2" disabled={isLoading}>
          <HiOutlineDocumentText className="h-4 w-4" />Summarize Meeting
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardContent className="py-6">
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium text-blue-700">{loadingMessage || 'Processing...'}</p>
            </div>
            <div className="mt-4 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Thread List - Left Column */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <HiOutlineEnvelope className="h-5 w-5" />Recent Threads
                </CardTitle>
                <Badge variant="secondary">{filteredThreads.length}</Badge>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <div className="relative flex-1">
                  <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search threads..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-9 text-sm" />
                </div>
              </div>
              <div className="flex gap-1 mt-2">
                {(['all', 'flagged', 'pending'] as const).map(f => (
                  <Button key={f} variant={activeFilter === f ? 'default' : 'ghost'} size="sm" className="text-xs h-7 capitalize" onClick={() => setActiveFilter(f)}>{f}</Button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[380px]">
                {filteredThreads.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                    <HiOutlineEnvelope className="h-10 w-10 text-muted-foreground/40 mb-3" />
                    <p className="text-sm text-muted-foreground">
                      {sampleMode ? 'No matching threads' : 'No threads yet. Enable sample data or use the action buttons above to get started.'}
                    </p>
                  </div>
                ) : (
                  filteredThreads.map((thread, i) => (
                    <React.Fragment key={thread.id}>
                      <div className="px-4 py-3 hover:bg-muted/50 cursor-pointer transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              {thread.unread && <div className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />}
                              <span className={`text-sm truncate ${thread.unread ? 'font-semibold' : 'font-medium'}`}>{thread.sender}</span>
                            </div>
                            <p className="text-sm font-medium mt-0.5 truncate">{thread.subject}</p>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{thread.snippet}</p>
                          </div>
                          <span className="text-xs text-muted-foreground flex-shrink-0">{thread.timestamp}</span>
                        </div>
                      </div>
                      {i < filteredThreads.length - 1 && <Separator />}
                    </React.Fragment>
                  ))
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Roadmap Alerts */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <HiOutlineFlag className="h-5 w-5 text-amber-500" />Roadmap Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {flags.length === 0 ? (
                <div className="text-center py-6">
                  <HiOutlineFlag className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No roadmap alerts. Use the Manager agent to analyze threads for risks.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {flags.map((flag, i) => (
                    <div key={i} className={`rounded-lg border p-3 ${getSeverityColor(flag.severity)}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <HiOutlineExclamationTriangle className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="text-xs font-semibold uppercase">{flag.type ?? 'Alert'}</span>
                        <Badge variant="outline" className="text-[10px] ml-auto px-1.5 py-0">{flag.severity ?? 'unknown'}</Badge>
                      </div>
                      <p className="text-xs leading-relaxed">{flag.description ?? ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending Reminders */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <HiOutlineClock className="h-5 w-5 text-blue-500" />Pending Follow-ups
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingReminders.length === 0 ? (
                <div className="text-center py-6">
                  <HiOutlineClock className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No pending reminders. Set one from the Reminders section.</p>
                  <Button variant="ghost" size="sm" className="mt-2 text-xs" onClick={() => onNavigate('reminders')}>Go to Reminders</Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {pendingReminders.slice(0, 4).map(r => (
                    <div key={r.id} className="flex items-center gap-3 p-2 rounded-md bg-muted/50">
                      <div className="h-2 w-2 rounded-full bg-amber-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate">{r.subject}</p>
                        <p className="text-[10px] text-muted-foreground">{r.recipient} - {r.dueDate}</p>
                      </div>
                    </div>
                  ))}
                  {pendingReminders.length > 4 && (
                    <Button variant="ghost" size="sm" className="w-full text-xs" onClick={() => onNavigate('reminders')}>View all ({pendingReminders.length})</Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Action Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{dialogTitles[dialogType]}</DialogTitle>
            <p className="text-sm text-muted-foreground">{dialogDescriptions[dialogType]}</p>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {dialogType !== 'meeting' && (
              <div>
                <Label className="text-sm">Topic / Subject</Label>
                <Input placeholder={dialogType === 'draft' ? 'e.g., Q2 roadmap status update' : 'e.g., API integration blockers'} value={dialogInput.topic} onChange={(e) => setDialogInput(prev => ({ ...prev, topic: e.target.value }))} className="mt-1" />
              </div>
            )}
            <div>
              <Label className="text-sm">{dialogType === 'meeting' ? 'Meeting Notes / Transcript' : 'Context & Details'}</Label>
              <Textarea placeholder={dialogType === 'meeting' ? 'Paste your meeting notes here...' : 'Provide additional context...'} value={dialogInput.context} onChange={(e) => setDialogInput(prev => ({ ...prev, context: e.target.value }))} rows={5} className="mt-1" />
            </div>
            {dialogType === 'draft' && (
              <div>
                <Label className="text-sm">Recipients</Label>
                <Input placeholder="e.g., stakeholders, engineering leads" value={dialogInput.recipients} onChange={(e) => setDialogInput(prev => ({ ...prev, recipients: e.target.value }))} className="mt-1" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDialogSubmit} disabled={dialogType === 'meeting' ? !dialogInput.context.trim() : !dialogInput.topic.trim()}>
              <HiOutlineSparkles className="mr-2 h-4 w-4" />{dialogType === 'meeting' ? 'Summarize' : 'Generate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
