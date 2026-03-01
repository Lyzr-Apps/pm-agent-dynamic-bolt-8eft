'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { HiOutlineSquares2X2, HiOutlinePencilSquare, HiOutlineDocumentText, HiOutlineBellAlert, HiOutlineCog6Tooth, HiOutlineEnvelope, HiOutlineCheckCircle } from 'react-icons/hi2'

import DashboardSection from './sections/DashboardSection'
import ReviewSection from './sections/ReviewSection'
import MeetingSummarySection from './sections/MeetingSummarySection'
import RemindersSection from './sections/RemindersSection'
import SettingsSection from './sections/SettingsSection'

// Agent IDs
const PM_MANAGER_ID = '69a3d65603492e644552d547'
const EMAIL_AGENT_ID = '69a3d65688dd2763fb5822dc'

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

interface Reminder {
  id: string
  recipient: string
  subject: string
  content: string
  dueDate: string
  status: 'pending' | 'sent' | 'overdue'
}

type Section = 'dashboard' | 'review' | 'meeting' | 'reminders' | 'settings'

// ErrorBoundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const NAV_ITEMS: Array<{ key: Section; label: string; icon: React.ReactNode }> = [
  { key: 'dashboard', label: 'Dashboard', icon: <HiOutlineSquares2X2 className="h-5 w-5" /> },
  { key: 'review', label: 'Compose', icon: <HiOutlinePencilSquare className="h-5 w-5" /> },
  { key: 'meeting', label: 'Meetings', icon: <HiOutlineDocumentText className="h-5 w-5" /> },
  { key: 'reminders', label: 'Reminders', icon: <HiOutlineBellAlert className="h-5 w-5" /> },
  { key: 'settings', label: 'Settings', icon: <HiOutlineCog6Tooth className="h-5 w-5" /> },
]

export default function Page() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard')
  const [sampleMode, setSampleMode] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [managerResponse, setManagerResponse] = useState<ManagerResponse | null>(null)
  const [emailSendStatus, setEmailSendStatus] = useState<{ type: 'success' | 'error' | 'idle'; message: string }>({ type: 'idle', message: '' })
  const [emailSending, setEmailSending] = useState(false)
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null)
  const [reminderSendStatus, setReminderSendStatus] = useState<{ type: 'success' | 'error' | 'idle'; message: string }>({ type: 'idle', message: '' })

  // Load reminders from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('pm_hub_reminders')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setReminders(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  // Save reminders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pm_hub_reminders', JSON.stringify(reminders))
    } catch { /* ignore */ }
  }, [reminders])

  // Call Manager Agent
  const handleCallManager = useCallback(async (message: string, loadingMsg: string) => {
    setIsLoading(true)
    setLoadingMessage(loadingMsg)
    setActiveAgentId(PM_MANAGER_ID)
    setManagerResponse(null)
    setEmailSendStatus({ type: 'idle', message: '' })

    try {
      const result = await callAIAgent(message, PM_MANAGER_ID)
      if (result.success) {
        const data = result?.response?.result as ManagerResponse
        setManagerResponse(data ?? null)
      } else {
        setManagerResponse(null)
        setEmailSendStatus({ type: 'error', message: result?.error ?? 'Failed to get response from PM Manager agent.' })
      }
    } catch {
      setManagerResponse(null)
      setEmailSendStatus({ type: 'error', message: 'Network error calling PM Manager agent.' })
    } finally {
      setIsLoading(false)
      setLoadingMessage('')
      setActiveAgentId(null)
    }
  }, [])

  // Send Email via Email Delivery Agent
  const handleSendEmail = useCallback(async (recipient: string, subject: string, body: string) => {
    setEmailSending(true)
    setEmailSendStatus({ type: 'idle', message: '' })
    setActiveAgentId(EMAIL_AGENT_ID)

    try {
      const message = `Send an email to ${recipient} with subject "${subject}" and body: ${body}`
      const result = await callAIAgent(message, EMAIL_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        setEmailSendStatus({
          type: 'success',
          message: data?.confirmation_message ?? `Email sent successfully to ${recipient}.`
        })
      } else {
        setEmailSendStatus({ type: 'error', message: result?.error ?? 'Failed to send email.' })
      }
    } catch {
      setEmailSendStatus({ type: 'error', message: 'Network error sending email.' })
    } finally {
      setEmailSending(false)
      setActiveAgentId(null)
    }
  }, [])

  // Regenerate draft
  const handleRegenerate = useCallback(() => {
    if (managerResponse) {
      const topic = managerResponse?.content?.subject ?? 'previous topic'
      handleCallManager(
        `Regenerate the email draft about: ${topic}. Please provide an improved version with better structure and clarity.`,
        'Regenerating draft...'
      )
    }
  }, [managerResponse, handleCallManager])

  // Reminder handlers
  const handleAddReminder = useCallback((reminder: Omit<Reminder, 'id' | 'status'>) => {
    const newReminder: Reminder = {
      ...reminder,
      id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      status: 'pending'
    }
    setReminders(prev => [newReminder, ...prev])
  }, [])

  const handleDeleteReminder = useCallback((id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id))
  }, [])

  const handleSendReminder = useCallback(async (reminder: Reminder) => {
    setSendingReminderId(reminder.id)
    setReminderSendStatus({ type: 'idle', message: '' })
    setActiveAgentId(EMAIL_AGENT_ID)

    try {
      const message = `Send a follow-up reminder email to ${reminder.recipient} with subject "${reminder.subject}" and body: ${reminder.content}`
      const result = await callAIAgent(message, EMAIL_AGENT_ID)
      if (result.success) {
        setReminders(prev => prev.map(r => r.id === reminder.id ? { ...r, status: 'sent' as const } : r))
        setReminderSendStatus({ type: 'success', message: `Reminder sent to ${reminder.recipient}.` })
      } else {
        setReminderSendStatus({ type: 'error', message: result?.error ?? 'Failed to send reminder.' })
      }
    } catch {
      setReminderSendStatus({ type: 'error', message: 'Network error sending reminder.' })
    } finally {
      setSendingReminderId(null)
      setActiveAgentId(null)
    }
  }, [])

  const handleUpdateReminderStatus = useCallback((id: string, status: 'pending' | 'sent' | 'overdue') => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, status } : r))
  }, [])

  const roadmapFlags = Array.isArray(managerResponse?.roadmap_flags) ? managerResponse.roadmap_flags : []
  const pendingCount = reminders.filter(r => r.status === 'pending').length

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100/80 to-blue-50/40 text-foreground flex">
        {/* Sidebar */}
        <aside className="w-60 bg-card/80 backdrop-blur-md border-r border-border flex flex-col h-screen sticky top-0 flex-shrink-0">
          <div className="p-5 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <HiOutlineEnvelope className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-sm font-semibold tracking-tight">PM Communication</h1>
                <p className="text-[10px] text-muted-foreground">Hub</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.key}
                onClick={() => setActiveSection(item.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeSection === item.key ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
              >
                {item.icon}
                {item.label}
                {item.key === 'reminders' && pendingCount > 0 && (
                  <Badge variant="secondary" className="ml-auto text-[10px] h-5 min-w-[20px] flex items-center justify-center">{pendingCount}</Badge>
                )}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-border space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Sample Data</Label>
              <Switch checked={sampleMode} onCheckedChange={setSampleMode} />
            </div>
            <div className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-green-50 border border-green-200">
              <HiOutlineCheckCircle className="h-3.5 w-3.5 text-green-600" />
              <span className="text-[10px] font-medium text-green-700">Gmail Connected</span>
            </div>
            {activeAgentId && (
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-blue-50 border border-blue-200">
                <div className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse flex-shrink-0" />
                <span className="text-[10px] font-medium text-blue-700 truncate">
                  {activeAgentId === PM_MANAGER_ID ? 'PM Manager' : 'Email Agent'} active
                </span>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-screen overflow-y-auto">
          <header className="sticky top-0 z-10 bg-card/60 backdrop-blur-lg border-b border-border px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  {NAV_ITEMS.find(n => n.key === activeSection)?.label ?? 'Dashboard'}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {activeSection === 'dashboard' && 'Overview of threads, alerts, and pending actions'}
                  {activeSection === 'review' && 'Review and edit generated content before sending'}
                  {activeSection === 'meeting' && 'Summarize meeting notes into structured outputs'}
                  {activeSection === 'reminders' && 'Manage follow-up reminders and alerts'}
                  {activeSection === 'settings' && 'Configure preferences and integrations'}
                </p>
              </div>
            </div>
          </header>

          <div className="p-6">
            {activeSection === 'dashboard' && (
              <DashboardSection
                onNavigate={setActiveSection as (s: string) => void}
                isLoading={isLoading}
                loadingMessage={loadingMessage}
                onCallManager={handleCallManager}
                sampleMode={sampleMode}
                reminders={reminders}
                roadmapFlags={roadmapFlags}
              />
            )}
            {activeSection === 'review' && (
              <ReviewSection
                managerResponse={managerResponse}
                isLoading={isLoading}
                loadingMessage={loadingMessage}
                onSendEmail={handleSendEmail}
                onRegenerate={handleRegenerate}
                onNavigate={setActiveSection as (s: string) => void}
                emailSendStatus={emailSendStatus}
                emailSending={emailSending}
              />
            )}
            {activeSection === 'meeting' && (
              <MeetingSummarySection
                managerResponse={managerResponse}
                isLoading={isLoading}
                loadingMessage={loadingMessage}
                onCallManager={handleCallManager}
                onNavigate={setActiveSection as (s: string) => void}
                sampleMode={sampleMode}
              />
            )}
            {activeSection === 'reminders' && (
              <RemindersSection
                reminders={reminders}
                onAddReminder={handleAddReminder}
                onDeleteReminder={handleDeleteReminder}
                onSendReminder={handleSendReminder}
                onUpdateReminderStatus={handleUpdateReminderStatus}
                sendingReminderId={sendingReminderId}
                sendStatus={reminderSendStatus}
              />
            )}
            {activeSection === 'settings' && (
              <SettingsSection
                sampleMode={sampleMode}
                onToggleSample={setSampleMode}
              />
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
