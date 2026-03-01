'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { HiOutlineCog6Tooth, HiOutlineCheckCircle, HiOutlineEnvelope, HiOutlineBellAlert, HiOutlinePaintBrush } from 'react-icons/hi2'

interface SettingsSectionProps {
  sampleMode: boolean
  onToggleSample: (val: boolean) => void
}

export default function SettingsSection({ sampleMode, onToggleSample }: SettingsSectionProps) {
  const [signature, setSignature] = useState('Best regards,\n[Your Name]\nProduct Manager')
  const [notifications, setNotifications] = useState({
    emailSent: true,
    reminderDue: true,
    roadmapAlerts: true,
    draftsReady: false
  })
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <HiOutlineCog6Tooth className="h-5 w-5" />Settings
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Configure your PM Communication Hub preferences.</p>
      </div>

      {/* Gmail Connection */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlineEnvelope className="h-5 w-5" />Gmail Connection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <HiOutlineCheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium">Connected</p>
                <p className="text-xs text-muted-foreground">Gmail integration is active via OAuth. Emails can be sent and drafted.</p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200 text-xs">Active</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Email Signature */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlinePaintBrush className="h-5 w-5" />Default Email Signature
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={signature}
            onChange={(e) => setSignature(e.target.value)}
            rows={4}
            className="text-sm"
            placeholder="Enter your default email signature..."
          />
          <p className="text-xs text-muted-foreground">This signature will be suggested when composing emails.</p>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <HiOutlineBellAlert className="h-5 w-5" />Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Email Sent Confirmations</Label>
              <p className="text-xs text-muted-foreground">Get notified when emails are successfully sent.</p>
            </div>
            <Switch checked={notifications.emailSent} onCheckedChange={(val) => setNotifications(prev => ({ ...prev, emailSent: val }))} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Reminder Due Alerts</Label>
              <p className="text-xs text-muted-foreground">Get alerted when a follow-up reminder is due.</p>
            </div>
            <Switch checked={notifications.reminderDue} onCheckedChange={(val) => setNotifications(prev => ({ ...prev, reminderDue: val }))} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Roadmap Alert Notifications</Label>
              <p className="text-xs text-muted-foreground">Get notified about new roadmap flags and risks.</p>
            </div>
            <Switch checked={notifications.roadmapAlerts} onCheckedChange={(val) => setNotifications(prev => ({ ...prev, roadmapAlerts: val }))} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Draft Ready Notifications</Label>
              <p className="text-xs text-muted-foreground">Get notified when AI-generated drafts are ready for review.</p>
            </div>
            <Switch checked={notifications.draftsReady} onCheckedChange={(val) => setNotifications(prev => ({ ...prev, draftsReady: val }))} />
          </div>
        </CardContent>
      </Card>

      {/* Sample Data Toggle */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Demo Mode</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Sample Data</Label>
              <p className="text-xs text-muted-foreground">Show sample data to explore the interface without making real API calls.</p>
            </div>
            <Switch checked={sampleMode} onCheckedChange={onToggleSample} />
          </div>
        </CardContent>
      </Card>

      {/* Agent Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Powered By</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-2 rounded-md bg-muted/50">
            <div>
              <p className="text-sm font-medium">PM Communication Manager</p>
              <p className="text-xs text-muted-foreground">Orchestrates thread analysis, content drafting, and roadmap monitoring.</p>
            </div>
            <Badge variant="secondary" className="text-[10px]">Manager</Badge>
          </div>
          <div className="flex items-center justify-between p-2 rounded-md bg-muted/50">
            <div>
              <p className="text-sm font-medium">Email Delivery Agent</p>
              <p className="text-xs text-muted-foreground">Sends emails, replies, and follow-up reminders via Gmail.</p>
            </div>
            <Badge variant="secondary" className="text-[10px]">Delivery</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="text-sm text-green-600 flex items-center gap-1">
            <HiOutlineCheckCircle className="h-4 w-4" />Settings saved
          </span>
        )}
        <Button onClick={handleSave}>Save Settings</Button>
      </div>
    </div>
  )
}
