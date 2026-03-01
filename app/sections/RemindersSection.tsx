'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { HiOutlineBellAlert, HiOutlinePlusCircle, HiOutlinePaperAirplane, HiOutlineTrash, HiOutlineClock, HiOutlineCalendarDays, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi2'

// Types
interface Reminder {
  id: string
  recipient: string
  subject: string
  content: string
  dueDate: string
  status: 'pending' | 'sent' | 'overdue'
}

interface RemindersSectionProps {
  reminders: Reminder[]
  onAddReminder: (reminder: Omit<Reminder, 'id' | 'status'>) => void
  onDeleteReminder: (id: string) => void
  onSendReminder: (reminder: Reminder) => Promise<void>
  onUpdateReminderStatus: (id: string, status: 'pending' | 'sent' | 'overdue') => void
  sendingReminderId: string | null
  sendStatus: { type: 'success' | 'error' | 'idle'; message: string }
}

function getStatusColor(status: string) {
  switch (status) {
    case 'pending': return 'bg-amber-100 text-amber-700 border-amber-200'
    case 'sent': return 'bg-green-100 text-green-700 border-green-200'
    case 'overdue': return 'bg-red-100 text-red-700 border-red-200'
    default: return 'bg-muted text-muted-foreground'
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'pending': return <HiOutlineClock className="h-3.5 w-3.5" />
    case 'sent': return <HiOutlineCheckCircle className="h-3.5 w-3.5" />
    case 'overdue': return <HiOutlineXCircle className="h-3.5 w-3.5" />
    default: return <HiOutlineClock className="h-3.5 w-3.5" />
  }
}

export default function RemindersSection({ reminders, onAddReminder, onDeleteReminder, onSendReminder, onUpdateReminderStatus, sendingReminderId, sendStatus }: RemindersSectionProps) {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    recipient: '',
    subject: '',
    content: '',
    dueDate: ''
  })

  const handleSubmit = () => {
    if (!formData.recipient.trim() || !formData.subject.trim() || !formData.content.trim() || !formData.dueDate.trim()) return
    onAddReminder({
      recipient: formData.recipient,
      subject: formData.subject,
      content: formData.content,
      dueDate: formData.dueDate
    })
    setFormData({ recipient: '', subject: '', content: '', dueDate: '' })
    setShowForm(false)
  }

  const pendingCount = reminders.filter(r => r.status === 'pending').length
  const sentCount = reminders.filter(r => r.status === 'sent').length
  const overdueCount = reminders.filter(r => r.status === 'overdue').length

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <HiOutlineBellAlert className="h-5 w-5" />Reminders & Follow-ups
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Manage scheduled follow-up reminders and alerts.</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <HiOutlinePlusCircle className="h-4 w-4" />{showForm ? 'Cancel' : 'Add Reminder'}
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-2xl font-bold text-green-600">{sentCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Sent</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
            <p className="text-xs text-muted-foreground mt-1">Overdue</p>
          </CardContent>
        </Card>
      </div>

      {/* Send Status Banner */}
      {sendStatus.type !== 'idle' && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm ${sendStatus.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {sendStatus.type === 'success' ? <HiOutlineCheckCircle className="h-4 w-4 flex-shrink-0" /> : <HiOutlineXCircle className="h-4 w-4 flex-shrink-0" />}
          {sendStatus.message}
        </div>
      )}

      {/* Add Reminder Form */}
      {showForm && (
        <Card className="border-primary/20">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">New Reminder</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm">Recipient Email *</Label>
                <Input type="email" placeholder="recipient@example.com" value={formData.recipient} onChange={(e) => setFormData(prev => ({ ...prev, recipient: e.target.value }))} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm">Due Date *</Label>
                <Input type="date" value={formData.dueDate} onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))} className="mt-1" />
              </div>
            </div>
            <div>
              <Label className="text-sm">Subject *</Label>
              <Input placeholder="Follow-up: Q2 Roadmap Review" value={formData.subject} onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm">Reminder Content *</Label>
              <Textarea placeholder="Write your reminder content..." value={formData.content} onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))} rows={4} className="mt-1" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={!formData.recipient.trim() || !formData.subject.trim() || !formData.content.trim() || !formData.dueDate.trim()} className="gap-2">
                <HiOutlinePlusCircle className="h-4 w-4" />Add Reminder
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reminders List */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">All Reminders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {reminders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <HiOutlineBellAlert className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground mb-2">No reminders yet.</p>
              <p className="text-xs text-muted-foreground">Click &quot;Add Reminder&quot; to create your first follow-up reminder.</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[400px]">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-muted/50 text-xs font-medium text-muted-foreground border-b">
                <div className="col-span-3">Subject</div>
                <div className="col-span-3">Recipient</div>
                <div className="col-span-2">Due Date</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>
              {reminders.map((reminder, i) => (
                <React.Fragment key={reminder.id}>
                  <div className="grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-muted/30 transition-colors">
                    <div className="col-span-3">
                      <p className="text-sm font-medium truncate">{reminder.subject}</p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{reminder.content}</p>
                    </div>
                    <div className="col-span-3">
                      <p className="text-sm truncate">{reminder.recipient}</p>
                    </div>
                    <div className="col-span-2">
                      <div className="flex items-center gap-1.5 text-sm">
                        <HiOutlineCalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                        {reminder.dueDate}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <Badge variant="outline" className={`text-[10px] gap-1 ${getStatusColor(reminder.status)}`}>
                        {getStatusIcon(reminder.status)}
                        {reminder.status}
                      </Badge>
                    </div>
                    <div className="col-span-2 flex justify-end gap-1">
                      {reminder.status === 'pending' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => onSendReminder(reminder)} disabled={sendingReminderId === reminder.id}>
                          {sendingReminderId === reminder.id ? (
                            <div className="h-3 w-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <HiOutlinePaperAirplane className="h-3 w-3" />
                          )}
                          Send
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive" onClick={() => onDeleteReminder(reminder.id)}>
                        <HiOutlineTrash className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  {i < reminders.length - 1 && <Separator />}
                </React.Fragment>
              ))}
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
