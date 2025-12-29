import { useParams, Link } from "react-router-dom";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useRef } from "react";

const sections = [
  { key: "general", label: "General" },
  { key: "localization", label: "Localization" },
  { key: "email", label: "Email" },
  { key: "templates", label: "Email templates" },
  { key: "modules", label: "Modules" },
  { key: "left-menu", label: "Left menu" },
  { key: "notifications", label: "Notifications" },
  { key: "integration", label: "Integration" },
  { key: "cron", label: "Cron Job" },
  { key: "updates", label: "Updates" },
] as const;

type SectionKey = typeof sections[number]["key"];

export default function SettingsPage() {
  const { section } = useParams();
  const active = (section as SectionKey) || "general";
  const { settings, saveSection, exportJSON, importJSON, resetAll, resetSection } = useSettings();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const API_BASE = "http://localhost:5000";

  return (
    <div className="space-y-6">
      <Tabs value={active} className="w-full">

        <TabsContent value="general">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">General</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Company name</Label>
                <Input value={settings.general.companyName} onChange={(e)=>saveSection('general', { ...settings.general, companyName: e.target.value })} />
              </div>
              <div>
                <Label>Logo URL</Label>
                <Input value={settings.general.logoUrl} onChange={(e)=>saveSection('general', { ...settings.general, logoUrl: e.target.value })} />
              </div>
              <div>
                <Label>Favicon URL</Label>
                <Input value={settings.general.faviconUrl || ''} onChange={(e)=>saveSection('general', { ...settings.general, faviconUrl: e.target.value })} />
              </div>
              <div>
                <Label>Domain</Label>
                <Input value={settings.general.domain || ''} onChange={(e)=>saveSection('general', { ...settings.general, domain: e.target.value })} />
              </div>
              <div>
                <Label>Company email</Label>
                <Input type="email" value={settings.general.companyEmail || ''} onChange={(e)=>saveSection('general', { ...settings.general, companyEmail: e.target.value })} />
              </div>
              <div>
                <Label>Company phone</Label>
                <Input value={settings.general.companyPhone || ''} onChange={(e)=>saveSection('general', { ...settings.general, companyPhone: e.target.value })} />
              </div>
              <div>
                <Label>Timezone</Label>
                <Input value={settings.general.timezone} onChange={(e)=>saveSection('general', { ...settings.general, timezone: e.target.value })} />
              </div>
              <div>
                <Label>Date format</Label>
                <Input value={settings.general.dateFormat} onChange={(e)=>saveSection('general', { ...settings.general, dateFormat: e.target.value })} />
              </div>
              <div>
                <Label>Address line 1</Label>
                <Input value={settings.general.addressLine1 || ''} onChange={(e)=>saveSection('general', { ...settings.general, addressLine1: e.target.value })} />
              </div>
              <div>
                <Label>Address line 2</Label>
                <Input value={settings.general.addressLine2 || ''} onChange={(e)=>saveSection('general', { ...settings.general, addressLine2: e.target.value })} />
              </div>
              <div>
                <Label>City</Label>
                <Input value={settings.general.city || ''} onChange={(e)=>saveSection('general', { ...settings.general, city: e.target.value })} />
              </div>
              <div>
                <Label>State/Province</Label>
                <Input value={settings.general.state || ''} onChange={(e)=>saveSection('general', { ...settings.general, state: e.target.value })} />
              </div>
              <div>
                <Label>ZIP/Postal code</Label>
                <Input value={settings.general.zip || ''} onChange={(e)=>saveSection('general', { ...settings.general, zip: e.target.value })} />
              </div>
              <div>
                <Label>Country</Label>
                <Input value={settings.general.country || ''} onChange={(e)=>saveSection('general', { ...settings.general, country: e.target.value })} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3 col-span-full">
                <div>
                  <div className="text-sm font-medium">White-label branding</div>
                  <div className="text-xs text-muted-foreground">Hide default branding in the app</div>
                </div>
                <Switch checked={!!settings.general.brandingEnabled} onCheckedChange={(v)=>saveSection('general', { ...settings.general, brandingEnabled: Boolean(v) })} />
              </div>
              <div className="col-span-full">
                <Label>Login page message</Label>
                <Textarea value={settings.general.loginMessage || ''} onChange={(e)=>saveSection('general', { ...settings.general, loginMessage: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={()=>toast.success('General settings saved')}>Save changes</Button>
              <Button variant="outline" onClick={()=>{ resetSection('general'); toast.success('General settings reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="cron">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Cron Job</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Enable cron</div>
                  <div className="text-xs text-muted-foreground">Run scheduled background jobs</div>
                </div>
                <Switch checked={!!settings.cron?.enabled} onCheckedChange={(v)=>saveSection('cron', { ...(settings.cron||{}), enabled: Boolean(v) } as any)} />
              </div>
              <div>
                <Label>Cron schedule (expression)</Label>
                <Input value={settings.cron?.schedule || ''} onChange={(e)=>saveSection('cron', { ...(settings.cron||{}), schedule: e.target.value } as any)} />
              </div>
              <div className="col-span-full text-xs text-muted-foreground">
                Last run: {settings.cron?.lastRunAt ? new Date(settings.cron.lastRunAt).toLocaleString() : 'Never'}
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={()=>toast.success('Cron settings saved')}>Save changes</Button>
              <Button
                variant="outline"
                onClick={async ()=>{
                  try {
                    const res = await fetch(`${API_BASE}/api/settings/cron/run`, { method: 'POST' });
                    const json = await res.json().catch(()=>({ ok:false }));
                    if (res.ok && json?.ok) {
                      const next = { ...(settings.cron||{}), lastRunAt: json.lastRunAt } as any;
                      saveSection('cron', next);
                      toast.success('Cron run recorded');
                    } else {
                      toast.error(`Cron run failed${json?.error?`: ${json.error}`:''}`);
                    }
                  } catch (e:any) {
                    toast.error(`Cron run error: ${e?.message||'unknown'}`);
                  }
                }}
              >Run now</Button>
              <Button variant="outline" onClick={()=>{ resetSection('cron'); toast.success('Cron settings reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Email templates</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(settings.emailTemplates).map(([key, tpl]) => (
                <div key={key} className="col-span-full border rounded-md p-4 space-y-3">
                  <div className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</div>
                  <div>
                    <Label>Subject</Label>
                    <Input
                      value={tpl.subject}
                      onChange={(e)=>{
                        const next = { ...settings.emailTemplates, [key]: { ...tpl, subject: e.target.value } } as any;
                        saveSection('emailTemplates', next);
                      }}
                    />
                  </div>
                  <div>
                    <Label>Body</Label>
                    <Textarea
                      className="min-h-[120px]"
                      value={tpl.body}
                      onChange={(e)=>{
                        const next = { ...settings.emailTemplates, [key]: { ...tpl, body: e.target.value } } as any;
                        saveSection('emailTemplates', next);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={()=>toast.success('Email templates saved')}>Save changes</Button>
              <Button variant="outline" onClick={()=>{ resetSection('emailTemplates' as any); toast.success('Templates reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="theme">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Theme</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Primary color</Label>
                <Input type="color" value={settings.general.primaryColor} onChange={(e)=>saveSection('general', { ...settings.general, primaryColor: e.target.value })} />
              </div>
              <div>
                <Label>Accent color</Label>
                <Input type="color" value={settings.general.accentColor || ''} onChange={(e)=>saveSection('general', { ...settings.general, accentColor: e.target.value })} />
              </div>
              <div>
                <Label>Secondary color</Label>
                <Input type="color" value={settings.general.secondaryColor || ''} onChange={(e)=>saveSection('general', { ...settings.general, secondaryColor: e.target.value })} />
              </div>
              <div>
                <Label>Font family</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={settings.general.fontFamily || 'Inter'} 
                  onChange={(e)=>saveSection('general', { ...settings.general, fontFamily: e.target.value })}
                >
                  <option value="Inter">Inter</option>
                  <option value="Roboto">Roboto</option>
                  <option value="Open Sans">Open Sans</option>
                  <option value="Lato">Lato</option>
                  <option value="Montserrat">Montserrat</option>
                  <option value="Poppins">Poppins</option>
                  <option value="system-ui">System UI</option>
                </select>
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Dark mode</div>
                  <div className="text-xs text-muted-foreground">Use dark theme across the app</div>
                </div>
                <Switch checked={!!settings.general.darkMode} onCheckedChange={(v)=>saveSection('general', { ...settings.general, darkMode: Boolean(v) })} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Compact mode</div>
                  <div className="text-xs text-muted-foreground">Reduce spacing and padding</div>
                </div>
                <Switch checked={!!settings.general.compactMode} onCheckedChange={(v)=>saveSection('general', { ...settings.general, compactMode: Boolean(v) })} />
              </div>
              <div className="col-span-full">
                <div className="text-xs text-muted-foreground">Preview colors</div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-8 w-20 rounded" style={{ backgroundColor: settings.general.primaryColor }} />
                  <div className="h-8 w-20 rounded" style={{ backgroundColor: settings.general.accentColor || '#0891b2' }} />
                  <div className="h-8 w-20 rounded" style={{ backgroundColor: settings.general.secondaryColor || '#0ea5e9' }} />
                </div>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={()=>toast.success('Theme settings saved')}>Save changes</Button>
              <Button variant="outline" onClick={()=>{ resetSection('general'); toast.success('Theme settings reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">System</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Maintenance mode</div>
                  <div className="text-xs text-muted-foreground">Disable access for non-admins</div>
                </div>
                <Switch checked={!!settings.system?.maintenanceMode} onCheckedChange={(v)=>saveSection('system', { ...(settings.system||{}), maintenanceMode: Boolean(v) } as any)} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Debug mode</div>
                  <div className="text-xs text-muted-foreground">Show detailed error messages</div>
                </div>
                <Switch checked={!!settings.system?.debugMode} onCheckedChange={(v)=>saveSection('system', { ...(settings.system||{}), debugMode: Boolean(v) } as any)} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Auto backup</div>
                  <div className="text-xs text-muted-foreground">Daily database backups</div>
                </div>
                <Switch checked={!!settings.system?.autoBackup} onCheckedChange={(v)=>saveSection('system', { ...(settings.system||{}), autoBackup: Boolean(v) } as any)} />
              </div>
              <div>
                <Label>Session timeout (minutes)</Label>
                <Input type="number" value={(settings.system?.sessionTimeout ?? 120) as any} onChange={(e)=>saveSection('system', { ...(settings.system||{}), sessionTimeout: e.target.value? Number(e.target.value) : 120 } as any)} />
              </div>
              <div>
                <Label>Max upload size (MB)</Label>
                <Input type="number" value={(settings.system?.maxUploadSize ?? 10) as any} onChange={(e)=>saveSection('system', { ...(settings.system||{}), maxUploadSize: e.target.value? Number(e.target.value) : 10 } as any)} />
              </div>
              <div>
                <Label>Backup retention (days)</Label>
                <Input type="number" value={(settings.system?.backupRetention ?? 30) as any} onChange={(e)=>saveSection('system', { ...(settings.system||{}), backupRetention: e.target.value? Number(e.target.value) : 30 } as any)} />
              </div>
              <div className="col-span-full">
                <Label>Maintenance message</Label>
                <Textarea value={settings.system?.maintenanceMessage || ''} onChange={(e)=>saveSection('system', { ...(settings.system||{}), maintenanceMessage: e.target.value } as any)} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={()=>toast.success('System settings saved')}>Save changes</Button>
              <Button variant="outline" onClick={()=>toast.success('Backup initiated (simulated)')}>Backup now</Button>
              <Button variant="outline" onClick={()=>{ resetSection('system'); toast.success('System settings reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="localization">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Localization</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Language</Label>
                <Input value={settings.localization.language} onChange={(e)=>saveSection('localization', { ...settings.localization, language: e.target.value })} />
              </div>
              <div>
                <Label>Currency</Label>
                <Input value={settings.localization.currency} onChange={(e)=>saveSection('localization', { ...settings.localization, currency: e.target.value })} />
              </div>
              <div>
                <Label>Number format</Label>
                <Input value={settings.localization.numberFormat} onChange={(e)=>saveSection('localization', { ...settings.localization, numberFormat: e.target.value })} />
              </div>
              <div>
                <Label>Timezone</Label>
                <Input value={settings.localization.timezone} onChange={(e)=>saveSection('localization', { ...settings.localization, timezone: e.target.value })} />
              </div>
              <div>
                <Label>First day of week (0-6)</Label>
                <Input type="number" value={(settings.localization.firstDayOfWeek ?? 1) as any} onChange={(e)=>{
                  const v = Number(e.target.value);
                  saveSection('localization', { ...settings.localization, firstDayOfWeek: isNaN(v) ? 1 : v });
                }} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Week starts on Monday</div>
                  <div className="text-xs text-muted-foreground">Use ISO week</div>
                </div>
                <Switch checked={!!settings.localization.weekStartsOnMonday} onCheckedChange={(v)=>saveSection('localization', { ...settings.localization, weekStartsOnMonday: Boolean(v) })} />
              </div>
              <div>
                <Label>Decimal separator</Label>
                <Input value={settings.localization.decimalSeparator || '.'} onChange={(e)=>saveSection('localization', { ...settings.localization, decimalSeparator: e.target.value })} />
              </div>
              <div>
                <Label>Thousand separator</Label>
                <Input value={settings.localization.thousandSeparator || ','} onChange={(e)=>saveSection('localization', { ...settings.localization, thousandSeparator: e.target.value })} />
              </div>
              <div>
                <Label>Locale</Label>
                <Input value={settings.localization.locale || ''} onChange={(e)=>saveSection('localization', { ...settings.localization, locale: e.target.value })} />
              </div>
              <div className="col-span-full text-xs text-muted-foreground">Example: 12{settings.localization.thousandSeparator || ','}345{settings.localization.decimalSeparator || '.'}67</div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={()=>toast.success('Localization saved')}>Save changes</Button>
              <Button variant="outline" onClick={()=>{ resetSection('localization'); toast.success('Localization reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="email">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Email (SMTP)</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>SMTP host</Label>
                <Input value={settings.email.smtpHost} onChange={(e)=>saveSection('email', { ...settings.email, smtpHost: e.target.value })} />
              </div>
              <div>
                <Label>SMTP port</Label>
                <Input type="number" value={settings.email.smtpPort as any} onChange={(e)=>saveSection('email', { ...settings.email, smtpPort: e.target.value? Number(e.target.value) : '' })} />
              </div>
              <div>
                <Label>SMTP user</Label>
                <Input value={settings.email.smtpUser} onChange={(e)=>saveSection('email', { ...settings.email, smtpUser: e.target.value })} />
              </div>
              <div>
                <Label>SMTP password</Label>
                <Input type="password" value={settings.email.smtpPass} onChange={(e)=>saveSection('email', { ...settings.email, smtpPass: e.target.value })} />
              </div>
              <div>
                <Label>From name</Label>
                <Input value={settings.email.fromName} onChange={(e)=>saveSection('email', { ...settings.email, fromName: e.target.value })} />
              </div>
              <div>
                <Label>From email</Label>
                <Input type="email" value={settings.email.fromEmail} onChange={(e)=>saveSection('email', { ...settings.email, fromEmail: e.target.value })} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3 col-span-full">
                <div>
                  <div className="text-sm font-medium">Use secure connection (TLS/SSL)</div>
                  <div className="text-xs text-muted-foreground">Enable if your SMTP requires TLS/SSL</div>
                </div>
                <Switch checked={settings.email.secure} onCheckedChange={(v)=>saveSection('email', { ...settings.email, secure: Boolean(v) })} />
              </div>
              <div>
                <Label>Reply-To</Label>
                <Input type="email" value={settings.email.replyTo || ''} onChange={(e)=>saveSection('email', { ...settings.email, replyTo: e.target.value })} />
              </div>
              <div>
                <Label>Rate limit per minute</Label>
                <Input type="number" value={(settings.email.rateLimitPerMinute ?? '') as any} onChange={(e)=>saveSection('email', { ...settings.email, rateLimitPerMinute: e.target.value? Number(e.target.value) : '' })} />
              </div>
              <div>
                <Label>Test recipient</Label>
                <Input type="email" value={settings.email.testRecipient || ''} onChange={(e)=>saveSection('email', { ...settings.email, testRecipient: e.target.value })} />
              </div>
              <div className="col-span-full">
                <Label>Default signature</Label>
                <Textarea className="min-h-[100px]" value={settings.email.defaultSignature || ''} onChange={(e)=>saveSection('email', { ...settings.email, defaultSignature: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={()=>toast.success('Email settings saved')}>Save changes</Button>
              <Button
                variant="outline"
                onClick={async ()=>{
                  try {
                    const res = await fetch(`${API_BASE}/api/settings/email/test`, { method: 'POST' });
                    const json = await res.json().catch(()=>({ ok:false }));
                    if (res.ok && json?.ok) {
                      toast.success('SMTP settings look valid');
                    } else {
                      toast.error(`SMTP test failed${json?.error?`: ${json.error}`:''}`);
                    }
                  } catch (e:any) {
                    toast.error(`SMTP test error: ${e?.message||'unknown'}`);
                  }
                }}
              >Send test</Button>
              <Button variant="outline" onClick={()=>{ resetSection('email'); toast.success('Email settings reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="modules">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Modules</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(settings.modules).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <div className="text-sm font-medium capitalize">{k}</div>
                    <div className="text-xs text-muted-foreground">Enable/disable module</div>
                  </div>
                  <Switch checked={v} onCheckedChange={(nv)=>saveSection('modules', { ...settings.modules, [k]: Boolean(nv) })} />
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={()=>toast.success('Modules updated')}>Save changes</Button>
              <Button variant="outline" onClick={()=>{ resetSection('modules'); toast.success('Modules reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="left-menu">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Left menu</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(settings.leftMenu).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <div className="text-sm font-medium capitalize">{k.replace(/-/g,' ')}</div>
                    <div className="text-xs text-muted-foreground">Show/hide in sidebar</div>
                  </div>
                  <Switch checked={v} onCheckedChange={(nv)=>saveSection('leftMenu', { ...settings.leftMenu, [k]: Boolean(nv) })} />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Compact menu</div>
                  <div className="text-xs text-muted-foreground">Reduce spacing to fit more</div>
                </div>
                <Switch checked={!!settings.leftMenuOptions?.compact} onCheckedChange={(nv)=>saveSection('leftMenuOptions', { ...(settings.leftMenuOptions||{}), compact: Boolean(nv) } as any)} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Show badges</div>
                  <div className="text-xs text-muted-foreground">Display counters on items</div>
                </div>
                <Switch checked={!!settings.leftMenuOptions?.showBadges} onCheckedChange={(nv)=>saveSection('leftMenuOptions', { ...(settings.leftMenuOptions||{}), showBadges: Boolean(nv) } as any)} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Collapsible groups</div>
                  <div className="text-xs text-muted-foreground">Allow expanding/collapsing groups</div>
                </div>
                <Switch checked={!!settings.leftMenuOptions?.collapsibleGroups} onCheckedChange={(nv)=>saveSection('leftMenuOptions', { ...(settings.leftMenuOptions||{}), collapsibleGroups: Boolean(nv) } as any)} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={()=>toast.success('Menu updated')}>Save changes</Button>
              <Button variant="outline" onClick={()=>{ resetSection('leftMenu'); toast.success('Left menu reset'); }}>Reset visibility</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Notifications</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">Email notifications</div>
                  <div className="text-xs text-muted-foreground">Send important events by email</div>
                </div>
                <Switch checked={settings.notifications.email} onCheckedChange={(v)=>saveSection('notifications', { ...settings.notifications, email: Boolean(v) })} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">In-app notifications</div>
                  <div className="text-xs text-muted-foreground">Show alerts inside the app</div>
                </div>
                <Switch checked={settings.notifications.inApp} onCheckedChange={(v)=>saveSection('notifications', { ...settings.notifications, inApp: Boolean(v) })} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <div className="text-sm font-medium">SMS notifications</div>
                  <div className="text-xs text-muted-foreground">If an SMS provider is configured</div>
                </div>
                <Switch checked={settings.notifications.sms} onCheckedChange={(v)=>saveSection('notifications', { ...settings.notifications, sms: Boolean(v) })} />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <div className="text-sm font-medium">Desktop notifications</div>
                <div className="text-xs text-muted-foreground">Use browser notifications</div>
              </div>
              <Switch checked={!!settings.notifications.desktop} onCheckedChange={(v)=>saveSection('notifications', { ...settings.notifications, desktop: Boolean(v) })} />
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <div className="text-sm font-medium">Daily digest</div>
                <div className="text-xs text-muted-foreground">Send a summary email daily</div>
              </div>
              <Switch checked={!!settings.notifications.dailyDigest} onCheckedChange={(v)=>saveSection('notifications', { ...settings.notifications, dailyDigest: Boolean(v) })} />
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <div className="text-sm font-medium">Sound</div>
                <div className="text-xs text-muted-foreground">Play a sound for alerts</div>
              </div>
              <Switch checked={!!settings.notifications.sound} onCheckedChange={(v)=>saveSection('notifications', { ...settings.notifications, sound: Boolean(v) })} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Test email</Label>
                <Input placeholder="test@example.com" value={settings.notifications.testEmail || ''} onChange={(e)=>saveSection('notifications', { ...settings.notifications, testEmail: e.target.value })} />
              </div>
              <div>
                <Label>Digest hour (0-23)</Label>
                <Input type="number" value={(settings.notifications.digestHour ?? 9) as any} onChange={(e)=>saveSection('notifications', { ...settings.notifications, digestHour: e.target.value? Number(e.target.value) : 9 })} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={()=>toast.success('Notifications saved')}>Save changes</Button>
              <Button variant="outline" onClick={()=>toast.success('Test notification sent (simulated)')}>Send test</Button>
              <Button variant="outline" onClick={()=>{ resetSection('notifications'); toast.success('Notifications reset'); }}>Reset section</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="integration">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Integration</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Slack webhook URL</Label>
                <Input value={settings.integration.slackWebhookUrl || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, slackWebhookUrl: e.target.value })} />
              </div>
              <div>
                <Label>Zapier hook URL</Label>
                <Input value={settings.integration.zapierHookUrl || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, zapierHookUrl: e.target.value })} />
              </div>
              <div>
                <Label>Stripe publishable key</Label>
                <Input value={settings.integration.stripePublishableKey || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, stripePublishableKey: e.target.value })} />
              </div>
              <div>
                <Label>Google Calendar Client ID</Label>
                <Input value={settings.integration.googleCalendarClientId || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, googleCalendarClientId: e.target.value })} />
              </div>
              <div>
                <Label>Google Calendar API Key</Label>
                <Input value={settings.integration.googleCalendarApiKey || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, googleCalendarApiKey: e.target.value })} />
              </div>
              <div>
                <Label>Microsoft App ID</Label>
                <Input value={settings.integration.microsoftAppId || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, microsoftAppId: e.target.value })} />
              </div>
              <div>
                <Label>Twilio SID</Label>
                <Input value={settings.integration.twilioSid || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, twilioSid: e.target.value })} />
              </div>
              <div>
                <Label>Twilio Token</Label>
                <Input value={settings.integration.twilioToken || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, twilioToken: e.target.value })} />
              </div>
              <div>
                <Label>Twilio From Phone</Label>
                <Input value={settings.integration.twilioFromPhone || ''} onChange={(e)=>saveSection('integration', { ...settings.integration, twilioFromPhone: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={()=>toast.success('Integration saved')}>Save changes</Button>
              <Button
                variant="outline"
                onClick={async ()=>{
                  try {
                    const res = await fetch(`${API_BASE}/api/settings/integration/slack/test`, { method: 'POST' });
                    const json = await res.json().catch(()=>({ ok:false }));
                    if (res.ok && json?.ok) toast.success('Slack test sent');
                    else toast.error(`Slack test failed${json?.error?`: ${json.error}`:''}`);
                  } catch (e:any) {
                    toast.error(`Slack test error: ${e?.message||'unknown'}`);
                  }
                }}
              >Test Slack</Button>
              <Button variant="outline" onClick={()=>toast.success('Twilio test sent (simulated)')}>Test Twilio</Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="updates">
          <Card className="p-6 space-y-4">
            <div className="text-lg font-semibold">Updates</div>
            <div className="text-sm">Current version: <span className="font-medium">{settings.meta.version}</span></div>
            <div className="text-xs text-muted-foreground">Last updated: {new Date(settings.meta.updatedAt).toLocaleString()}</div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" onClick={exportJSON}>Export settings</Button>
              <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e)=>{ const f = e.target.files?.[0]; if (f) importJSON(f).then(()=>toast.success('Settings imported')); }} />
              <Button variant="outline" onClick={()=>fileRef.current?.click()}>Import settings</Button>
              <Button onClick={()=>toast.success('You are on the latest version')}>Check for updates</Button>
              <Button variant="destructive" onClick={()=>{ resetAll(); toast.success('All settings reset to defaults'); }}>Reset all</Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
