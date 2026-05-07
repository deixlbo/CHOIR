"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Settings, 
  Clock, 
  MapPin, 
  Camera, 
  Bell, 
  DollarSign,
  Save,
  RefreshCw,
  CheckCircle2
} from "lucide-react"
import type { SystemSettings } from "@/lib/types"

export default function SettingsPage() {
  const [settings, setSettings] = useState<SystemSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings")
      if (res.ok) {
        const data = await res.json()
        setSettings(data.settings)
      }
    } catch (error) {
      console.error("Failed to fetch settings:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!settings) return
    setSaving(true)
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      })
      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch (error) {
      console.error("Failed to save settings:", error)
    } finally {
      setSaving(false)
    }
  }

  const updateSettings = (updates: Partial<SystemSettings>) => {
    if (settings) {
      setSettings({ ...settings, ...updates })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Failed to load settings</p>
        <Button onClick={fetchSettings} className="mt-4">
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Settings</h1>
          <p className="text-muted-foreground">Configure attendance, penalties, and system behavior</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saved ? "Saved!" : "Save Changes"}
        </Button>
      </div>

      <Tabs defaultValue="attendance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="attendance" className="gap-2">
            <Clock className="h-4 w-4" />
            <span className="hidden sm:inline">Attendance</span>
          </TabsTrigger>
          <TabsTrigger value="location" className="gap-2">
            <MapPin className="h-4 w-4" />
            <span className="hidden sm:inline">Location</span>
          </TabsTrigger>
          <TabsTrigger value="verification" className="gap-2">
            <Camera className="h-4 w-4" />
            <span className="hidden sm:inline">Verification</span>
          </TabsTrigger>
          <TabsTrigger value="penalties" className="gap-2">
            <DollarSign className="h-4 w-4" />
            <span className="hidden sm:inline">Penalties</span>
          </TabsTrigger>
        </TabsList>

        {/* Attendance Settings */}
        <TabsContent value="attendance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Grace Period Settings
              </CardTitle>
              <CardDescription>
                Configure the time window for on-time attendance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="gracePeriod">Grace Period (minutes)</Label>
                  <Input
                    id="gracePeriod"
                    type="number"
                    min="0"
                    max="60"
                    value={settings.gracePeriodMinutes}
                    onChange={(e) => updateSettings({ gracePeriodMinutes: parseInt(e.target.value) || 0 })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Members arriving within this time after event start are marked as on-time
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lateThreshold">Late Threshold (minutes)</Label>
                  <Input
                    id="lateThreshold"
                    type="number"
                    min="0"
                    max="120"
                    value={settings.lateThresholdMinutes}
                    onChange={(e) => updateSettings({ lateThresholdMinutes: parseInt(e.target.value) || 0 })}
                  />
                  <p className="text-xs text-muted-foreground">
                    Members arriving after this time are marked as late
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label>Auto-close Attendance</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically close attendance after event ends
                  </p>
                </div>
                <Switch
                  checked={settings.autoCloseAttendance}
                  onCheckedChange={(checked) => updateSettings({ autoCloseAttendance: checked })}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label>Allow Self Check-in</Label>
                  <p className="text-sm text-muted-foreground">
                    Members can check-in using their own device
                  </p>
                </div>
                <Switch
                  checked={settings.allowSelfCheckIn}
                  onCheckedChange={(checked) => updateSettings({ allowSelfCheckIn: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Location Settings */}
        <TabsContent value="location" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Geo-Location Validation
              </CardTitle>
              <CardDescription>
                Verify member location during check-in
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label>Enable Geo-Location</Label>
                  <p className="text-sm text-muted-foreground">
                    Require location verification for attendance
                  </p>
                </div>
                <Switch
                  checked={settings.geoLocationEnabled}
                  onCheckedChange={(checked) => updateSettings({ geoLocationEnabled: checked })}
                />
              </div>

              {settings.geoLocationEnabled && (
                <>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="venueLat">Venue Latitude</Label>
                      <Input
                        id="venueLat"
                        type="number"
                        step="0.000001"
                        value={settings.venueLatitude || ""}
                        onChange={(e) => updateSettings({ venueLatitude: parseFloat(e.target.value) || undefined })}
                        placeholder="e.g., 14.5995"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="venueLng">Venue Longitude</Label>
                      <Input
                        id="venueLng"
                        type="number"
                        step="0.000001"
                        value={settings.venueLongitude || ""}
                        onChange={(e) => updateSettings({ venueLongitude: parseFloat(e.target.value) || undefined })}
                        placeholder="e.g., 120.9842"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="geoRadius">Allowed Radius (meters)</Label>
                    <Input
                      id="geoRadius"
                      type="number"
                      min="10"
                      max="1000"
                      value={settings.geoRadiusMeters}
                      onChange={(e) => updateSettings({ geoRadiusMeters: parseInt(e.target.value) || 100 })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Maximum distance from venue for valid check-in
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Verification Settings */}
        <TabsContent value="verification" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5 text-primary" />
                Selfie Verification
              </CardTitle>
              <CardDescription>
                Require photo verification during check-in
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label>Enable Selfie Verification</Label>
                  <p className="text-sm text-muted-foreground">
                    Members must take a selfie when checking in
                  </p>
                </div>
                <Switch
                  checked={settings.selfieVerificationEnabled}
                  onCheckedChange={(checked) => updateSettings({ selfieVerificationEnabled: checked })}
                />
              </div>

              {settings.selfieVerificationEnabled && (
                <div className="rounded-lg border border-accent/50 bg-accent/10 p-4">
                  <div className="flex items-start gap-3">
                    <Bell className="h-5 w-5 text-accent mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">How it works</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        When enabled, members will be prompted to take a selfie after scanning their QR code. 
                        The selfie is stored with the attendance record for verification purposes.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Penalty Settings */}
        <TabsContent value="penalties" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                Penalty Configuration
              </CardTitle>
              <CardDescription>
                Set penalty amounts for attendance violations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label>Enable Automatic Penalties</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically apply penalties for violations
                  </p>
                </div>
                <Switch
                  checked={settings.penaltiesEnabled}
                  onCheckedChange={(checked) => updateSettings({ penaltiesEnabled: checked })}
                />
              </div>

              {settings.penaltiesEnabled && (
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="latePenalty">Late Penalty Amount</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        PHP
                      </span>
                      <Input
                        id="latePenalty"
                        type="number"
                        min="0"
                        step="0.01"
                        className="pl-12"
                        value={settings.latePenaltyAmount}
                        onChange={(e) => updateSettings({ latePenaltyAmount: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="absentPenalty">Absent Penalty Amount</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        PHP
                      </span>
                      <Input
                        id="absentPenalty"
                        type="number"
                        min="0"
                        step="0.01"
                        className="pl-12"
                        value={settings.absentPenaltyAmount}
                        onChange={(e) => updateSettings({ absentPenaltyAmount: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
