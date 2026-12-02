import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { KOFI_COLOR, KOFI_COLOR_HOVER } from '../theme/constants'
import { alpha } from '@mui/material/styles'
import { getLightBg } from '../theme/tokens'
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  Snackbar,
  Alert,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
} from '@mui/material'
import {
  Save as SaveIcon,
  Upload as UploadIcon,
  ExpandMore as ExpandMoreIcon,
  Lock as LockIcon,
  Settings as SettingsIcon,
  Visibility as VisibilityIcon,
  Save as BackupIcon,
  Email as EmailIcon,
  Edit as EditIcon,
  Description as DescriptionIcon,
  Info as InfoIcon,
  SystemUpdate as UpdateIcon,
  AccountBalanceWallet,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material'
import { useSettings } from '../hooks/useSettings'
import { getAutoBackupError, clearAutoBackupError, type AutoBackupError } from '../services/autoBackupService'
import { isProtectionEnabled, setProtectionEnabled, setUserPassword, getUserPassword, setCustomHint, getCustomHint } from '../services/protection'
import { check } from '@tauri-apps/plugin-updater'
import { relaunch } from '@tauri-apps/plugin-process'
import { getVersion } from '@tauri-apps/api/app'
import { invoke } from '@tauri-apps/api/core'
import FundsManagement from '../components/funds/FundsManagement'
import { ReleaseNotes, stripInstallFooter } from '../components/UpdateChecker'
import { useThemeContext } from '../contexts/ThemeContext'
import { Palette as PaletteIcon } from '@mui/icons-material'

const defaultFieldLabels = {
  borrower_first_name: 'שם פרטי',
  borrower_last_name: 'שם משפחה',
  borrower_id_number: 'מספר זהות',
  borrower_phone: 'טלפון',
  borrower_phone2: 'טלפון נוסף',
  borrower_city: 'עיר',
  loan_amount: 'סכום הלוואה',
  loan_date: 'תאריך מתן',
  guarantor_name: 'שם ערב',
  donation_amount: 'סכום תרומה',
  deposit_amount: 'סכום הפקדה',
}

export default function Settings() {
  const navigate = useNavigate()
  const { settings, updateSetting, refreshSettings } = useSettings()
  const { t, i18n } = useTranslation()
  const { themeId, setThemeId, availableThemes } = useThemeContext()

  // כשל אחרון בכתיבת הגיבוי האוטומטי לנתיב שהוגדר (הגיבוי נשמר אז בהורדות)
  const [backupError, setBackupError] = useState<AutoBackupError | null>(null)
  useEffect(() => {
    getAutoBackupError().then(setBackupError)
  }, [])
  
  // Helper to check if text contains old template variables
  const isOldTemplate = (text: string) => text && (text.includes('{שם_') || text.includes('{סכום}') || text.includes('{תאריך}'))
  
  const [localSettings, setLocalSettings] = useState({
    gemach_name: settings.gemach_name || '',
    gemach_logo: settings.gemach_logo || '',
    gemach_document_frame: settings.gemach_document_frame || '',
    gemach_frame_margin_top: settings.gemach_frame_margin_top || 35,
    gemach_frame_margin_bottom: settings.gemach_frame_margin_bottom || 48,
    gemach_frame_margin_right: settings.gemach_frame_margin_right || 20,
    gemach_frame_margin_left: settings.gemach_frame_margin_left || 20,
    risk_threshold: settings.risk_threshold || '50000',
    id_required: settings.id_required || 'optional',
    currency: settings.currency || 'ILS',
    default_loan_months: settings.default_loan_months || '12',
    default_loan_type: settings.default_loan_type || 'flexible',
    auto_backup: settings.auto_backup || 'off',
    auto_backup_path: settings.auto_backup_path || '',
    show_recurring_options: settings.show_recurring_options || 'yes',
    date_format: settings.date_format || 'gregorian',
    show_payment_method: settings.show_payment_method || 'no',
    show_waitlist_tab: settings.show_waitlist_tab || 'yes',
    email_provider: settings.email_provider || 'gmail',
    gmail_oauth_sender_address: settings.gmail_oauth_sender_address || '',
    loan_document_text: isOldTemplate(settings.loan_document_text) ? '' : (settings.loan_document_text || ''),
    deposit_document_text: isOldTemplate(settings.deposit_document_text) ? '' : (settings.deposit_document_text || ''),
    report_repayments_order: settings.report_repayments_order || 'newest_first',
  })
  
  // Update local settings when settings change (e.g., after refresh)
  useEffect(() => {
    setLocalSettings({
      gemach_name: settings.gemach_name || '',
      gemach_logo: settings.gemach_logo || '',
      gemach_document_frame: settings.gemach_document_frame || '',
      gemach_frame_margin_top: settings.gemach_frame_margin_top || 35,
      gemach_frame_margin_bottom: settings.gemach_frame_margin_bottom || 48,
      gemach_frame_margin_right: settings.gemach_frame_margin_right || 20,
      gemach_frame_margin_left: settings.gemach_frame_margin_left || 20,
      risk_threshold: settings.risk_threshold || '50000',
      id_required: settings.id_required || 'optional',
      currency: settings.currency || 'ILS',
      default_loan_months: settings.default_loan_months || '12',
      default_loan_type: settings.default_loan_type || 'flexible',
      auto_backup: settings.auto_backup || 'off',
      auto_backup_path: settings.auto_backup_path || '',
      show_recurring_options: settings.show_recurring_options || 'yes',
      date_format: settings.date_format || 'gregorian',
      show_payment_method: settings.show_payment_method || 'no',
      show_waitlist_tab: settings.show_waitlist_tab || 'yes',
      email_provider: settings.email_provider || 'gmail',
    gmail_oauth_sender_address: settings.gmail_oauth_sender_address || '',
      loan_document_text: isOldTemplate(settings.loan_document_text) ? '' : (settings.loan_document_text || ''),
      deposit_document_text: isOldTemplate(settings.deposit_document_text) ? '' : (settings.deposit_document_text || ''),
      report_repayments_order: settings.report_repayments_order || 'newest_first',
    })
  }, [settings])
  const [fieldLabels, setFieldLabels] = useState<Record<string, string>>(
    settings.field_labels ? JSON.parse(settings.field_labels) : defaultFieldLabels
  )
  
  // עדכון fieldLabels כש-settings משתנה
  useEffect(() => {
    if (settings.field_labels) {
      try {
        setFieldLabels(JSON.parse(settings.field_labels))
      } catch {
        setFieldLabels(defaultFieldLabels)
      }
    }
  }, [settings.field_labels])
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [protectionEnabled, setProtectionEnabledState] = useState(false)
  const [customHint, setCustomHintState] = useState('')
  const [userPassword, setUserPasswordState] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [hasExistingPassword, setHasExistingPassword] = useState(false)
  const [checkingUpdate, setCheckingUpdate] = useState(false)
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false)
  const [updateInfo, setUpdateInfo] = useState<any>(null)
  const [downloading, setDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [appVersion, setAppVersion] = useState<string>('')
  const [connectingGoogle, setConnectingGoogle] = useState(false)
  const [googleError, setGoogleError] = useState('')
  const [disconnectingGoogle, setDisconnectingGoogle] = useState(false)

  useEffect(() => {
    loadProtectionSettings()
    loadAppVersion()
    // Sync i18n with settings
    if (settings.language && i18n.language !== settings.language) {
      i18n.changeLanguage(settings.language)
    }
  }, [settings.language, i18n])

  const loadAppVersion = async () => {
    try {
      const version = await getVersion()
      setAppVersion(version)
    } catch (err) {
      console.error('שגיאה בטעינת גרסה:', err)
      setAppVersion('4.6.0')
    }
  }

  const loadProtectionSettings = async () => {
    const enabled = await isProtectionEnabled()
    setProtectionEnabledState(enabled)
    const hint = await getCustomHint()
    setCustomHintState(hint || '')
    const existingPwd = await getUserPassword()
    setHasExistingPassword(!!existingPwd)
  }

  const handleProtectionToggle = async (enabled: boolean) => {
    await setProtectionEnabled(enabled)
    setProtectionEnabledState(enabled)
    setSnackbar({ open: true, message: enabled ? t('settings.protectionEnabled') : t('settings.protectionDisabled'), severity: 'success' })
  }

  const handleSavePassword = async () => {
    if (userPassword.length < 4) {
      setSnackbar({ open: true, message: t('settings.passwordTooShort'), severity: 'error' })
      return
    }
    if (userPassword !== confirmPassword) {
      setSnackbar({ open: true, message: t('settings.passwordMismatch'), severity: 'error' })
      return
    }
    await setUserPassword(userPassword)
    setHasExistingPassword(true)
    setUserPasswordState('')
    setConfirmPassword('')
    setSnackbar({ open: true, message: t('settings.passwordSaved'), severity: 'success' })
  }

  const handleSaveCustomHint = async () => {
    await setCustomHint(customHint)
    setSnackbar({ open: true, message: t('settings.hintSaved'), severity: 'success' })
  }

  const handleBrowseBackupFolder = async () => {
    try {
      const { open } = await import('@tauri-apps/plugin-dialog')
      const selected = await open({ directory: true, multiple: false })
      if (typeof selected === 'string' && selected) {
        setLocalSettings(prev => ({ ...prev, auto_backup_path: selected }))
      }
    } catch (error) {
      console.error('Error selecting backup folder:', error)
      setSnackbar({ open: true, message: t('settings.autoBackupBrowseError'), severity: 'error' })
    }
  }

  const handleSave = async () => {
    try {
      await updateSetting('gemach_name', localSettings.gemach_name)
      await updateSetting('risk_threshold', localSettings.risk_threshold)
      await updateSetting('field_labels', JSON.stringify(fieldLabels))
      await updateSetting('id_required', localSettings.id_required)
      await updateSetting('currency', localSettings.currency)
      await updateSetting('default_loan_months', localSettings.default_loan_months)
      await updateSetting('default_loan_type', localSettings.default_loan_type)
      await updateSetting('auto_backup', localSettings.auto_backup)
      await updateSetting('auto_backup_path', localSettings.auto_backup_path)
      if (localSettings.auto_backup_path !== settings.auto_backup_path) {
        await clearAutoBackupError()
        setBackupError(null)
      }
      await updateSetting('show_recurring_options', localSettings.show_recurring_options)
      await updateSetting('show_waitlist_tab', localSettings.show_waitlist_tab)
      await updateSetting('date_format', localSettings.date_format)
      await updateSetting('show_payment_method', localSettings.show_payment_method)
      await updateSetting('email_provider', localSettings.email_provider)
      await updateSetting('language', i18n.language)
      await updateSetting('report_repayments_order', localSettings.report_repayments_order)
      if (localSettings.gemach_logo !== settings.gemach_logo) {
        await updateSetting('gemach_logo', localSettings.gemach_logo)
      }
      setSnackbar({ open: true, message: t('settings.settingsSaved'), severity: 'success' })
      refreshSettings()
    } catch (error) {
      console.error('Error saving settings:', error)
      setSnackbar({ open: true, message: t('settings.settingsSaveError'), severity: 'error' })
    }
  }

  const handleConnectGoogleAccount = async () => {
    setConnectingGoogle(true)
    setGoogleError('')
    try {
      const connectedEmail = await invoke<string>('start_gmail_oauth_login')
      await updateSetting('gmail_oauth_sender_address', connectedEmail)
      await updateSetting('email_provider', 'gmail_oauth')
      setLocalSettings(current => ({ ...current, gmail_oauth_sender_address: connectedEmail }))
      // מעדכן את שאר העמודים שכבר פתוחים עם הגדרות ישנות בזיכרון
      await refreshSettings()
      setSnackbar({ open: true, message: `חשבון Google (${connectedEmail}) חובר בהצלחה.`, severity: 'success' })
    } catch (error) {
      console.error('Error connecting Google account:', error)
      const message = typeof error === 'string'
        ? error
        : error instanceof Error
          ? error.message
          : 'ההתחברות לחשבון Google נכשלה'
      // הודעת ה-Snackbar נעלמת אחרי 3 שניות, לכן השגיאה מוצגת גם קבוע בתוך כרטיס החיבור
      setGoogleError(message)
      setSnackbar({ open: true, message, severity: 'error' })
    } finally {
      setConnectingGoogle(false)
    }
  }

  const handleDisconnectGoogleAccount = async () => {
    const senderEmail = localSettings.gmail_oauth_sender_address.trim()
    if (!senderEmail) return

    setDisconnectingGoogle(true)
    try {
      await invoke('disconnect_gmail_oauth_account', { senderEmail })
      await updateSetting('gmail_oauth_sender_address', '')
      setLocalSettings(current => ({ ...current, gmail_oauth_sender_address: '' }))
      await refreshSettings()
      setSnackbar({ open: true, message: 'החיבור לחשבון Google הוסר.', severity: 'success' })
    } catch (error) {
      console.error('Error disconnecting Google account:', error)
      const message = typeof error === 'string'
        ? error
        : error instanceof Error
          ? error.message
          : 'לא ניתן להסיר את החיבור'
      setSnackbar({ open: true, message, severity: 'error' })
    } finally {
      setDisconnectingGoogle(false)
    }
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setSnackbar({ open: true, message: t('common.error') + ': ' + 'נא לבחור קובץ תמונה', severity: 'error' })
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const base64 = e.target?.result as string
      setLocalSettings({ ...localSettings, gemach_logo: base64 })
    }
    reader.readAsDataURL(file)
  }

  const handleCheckForUpdates = async () => {
    setCheckingUpdate(true)
    try {
      const update = await check()
      
      if (update?.available) {
        setUpdateInfo(update)
        setUpdateDialogOpen(true)
        console.log('✅ עדכון זמין:', update.version)
      } else {
        setSnackbar({ open: true, message: 'אין עדכונים זמינים. אתה משתמש בגרסה האחרונה!', severity: 'success' })
      }
    } catch (err: any) {
      console.error('❌ שגיאה בבדיקת עדכונים:', err)
      
      // אם זו שגיאה של "לא נמצא JSON" - זה אומר שאין releases עדיין
      if (err?.toString().includes('Could not fetch') || err?.toString().includes('valid release')) {
        setSnackbar({ open: true, message: 'אין עדכונים זמינים. אתה משתמש בגרסה האחרונה!', severity: 'success' })
      } else {
        setSnackbar({ open: true, message: 'לא ניתן לבדוק עדכונים כרגע', severity: 'error' })
      }
    } finally {
      setCheckingUpdate(false)
    }
  }

  const handleOpenKofi = async () => {
    const kofiUrl = 'https://ko-fi.com/N4N51O9Q5W'
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      await invoke('open_url', { url: kofiUrl })
    } catch {
      window.open(kofiUrl, '_blank')
    }
  }

  const handleInstallUpdate = async () => {
    if (!updateInfo) return
    
    setDownloading(true)
    try {
      await updateInfo.downloadAndInstall((progress: any) => {
        if (progress.event === 'Progress') {
          const percent = Math.round((progress.chunkLength / progress.contentLength) * 100)
          setDownloadProgress(percent)
        }
      })
      
      await relaunch()
    } catch (err) {
      console.error('❌ שגיאה בעדכון:', err)
      setSnackbar({ open: true, message: 'שגיאה בהתקנת העדכון', severity: 'error' })
      setDownloading(false)
    }
  }

  return (
    <Box>
      <Card sx={{ mb: 3, bgcolor: getLightBg('primary'), border: 1, borderColor: 'primary.light' }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h6">פאנל עיצוב שטרות ודוחות</Typography>
            <Typography variant="body2" color="text.secondary">
              עריכה מתקדמת ל-4 המסמכים (שטר הלוואה, דו"ח לווה, אישור קבלת תרומה, אישור קבלת הפקדה) — בלוקים, יישור, גופן, מסגרת ותצוגה מקדימה חיה.
            </Typography>
          </Box>
          <Button variant="contained" onClick={() => navigate('/settings/document-designer')}>
            פתח את הפאנל
          </Button>
        </CardContent>
      </Card>
      <Grid container spacing={3}>
        {/* General Settings */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <SettingsIcon /> {t('settings.general')}
              </Typography>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.language')}</InputLabel>
                <Select
                  value={i18n.language}
                  label={t('settings.language')}
                  onChange={async (e) => {
                    const newLang = e.target.value
                    await i18n.changeLanguage(newLang)
                    await updateSetting('language', newLang)
                  }}
                >
                  <MenuItem value="he">🇮🇱 עברית</MenuItem>
                  <MenuItem value="en">🇺🇸 English</MenuItem>
                </Select>
              </FormControl>

              {/* בחירת ערכת נושא */}
              <Accordion 
                sx={{ 
                  mb: 3,
                  border: 2,
                  borderColor: 'primary.main',
                  borderRadius: 1,
                  boxShadow: 2,
                  '&:before': {
                    display: 'none',
                  },
                  '& .MuiAccordionSummary-root': {
                    bgcolor: (theme) => alpha(theme.palette.common.black, 0.02),
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  aria-controls="theme-selector-content"
                  id="theme-selector-header"
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PaletteIcon fontSize="small" color="primary" />
                    <Typography variant="subtitle2" fontWeight="bold" color="primary">
                      ערכת צבעים
                    </Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Grid
                    container
                    spacing={2}
                    role="radiogroup"
                    aria-label="בחירת ערכת צבעים"
                  >
                    {availableThemes.map((theme) => {
                      const isActive = themeId === theme.id
                      return (
                        <Grid item xs={12} sm={6} key={theme.id}>
                          <Paper
                            role="radio"
                            aria-checked={isActive}
                            tabIndex={isActive ? 0 : -1}
                            onClick={() => {
                              setThemeId(theme.id)
                              setSnackbar({ open: true, message: `ערכת "${theme.label}" הופעלה`, severity: 'success' })
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault()
                                setThemeId(theme.id)
                                setSnackbar({ open: true, message: `ערכת "${theme.label}" הופעלה`, severity: 'success' })
                              } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                                e.preventDefault()
                                const currentIndex = availableThemes.findIndex(t => t.id === themeId)
                                const nextIndex = (currentIndex + 1) % availableThemes.length
                                const nextTheme = availableThemes[nextIndex]
                                setThemeId(nextTheme.id)
                                setSnackbar({ open: true, message: `ערכת "${nextTheme.label}" הופעלה`, severity: 'success' })
                              } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                                e.preventDefault()
                                const currentIndex = availableThemes.findIndex(t => t.id === themeId)
                                const prevIndex = (currentIndex - 1 + availableThemes.length) % availableThemes.length
                                const prevTheme = availableThemes[prevIndex]
                                setThemeId(prevTheme.id)
                                setSnackbar({ open: true, message: `ערכת "${prevTheme.label}" הופעלה`, severity: 'success' })
                              }
                            }}
                            sx={{
                              p: 2,
                              cursor: 'pointer',
                              border: 2,
                              borderColor: isActive ? 'primary.main' : 'divider',
                              transition: 'all 0.2s',
                              '&:hover': {
                                borderColor: isActive ? 'primary.dark' : 'primary.light',
                                transform: 'translateY(-2px)',
                                boxShadow: 2,
                              },
                              '&:focus': {
                                outline: '3px solid',
                                outlineColor: 'primary.main',
                                outlineOffset: '2px',
                              },
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                                {theme.label}
                              </Typography>
                              {isActive && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'primary.main' }}>
                                  <CheckCircleIcon fontSize="small" />
                                  <Typography variant="caption" fontWeight="bold">פעילה</Typography>
                                </Box>
                              )}
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                              {theme.description}
                            </Typography>
                            
                            {/* תצוגה מקדימה של צבעים */}
                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1 }}>
                              <Box
                                sx={{
                                  width: 28,
                                  height: 28,
                                  bgcolor: theme.spec.primary.main,
                                  borderRadius: 1,
                                  border: 1,
                                  borderColor: 'divider',
                                }}
                                title={`ראשי: ${theme.spec.primary.main}`}
                              />
                              <Box
                                sx={{
                                  width: 28,
                                  height: 28,
                                  bgcolor: theme.spec.secondary.main,
                                  borderRadius: 1,
                                  border: 1,
                                  borderColor: 'divider',
                                }}
                                title={`משני: ${theme.spec.secondary.main}`}
                              />
                              <Box
                                sx={{
                                  width: 28,
                                  height: 28,
                                  bgcolor: theme.spec.accent,
                                  borderRadius: 1,
                                  border: 1,
                                  borderColor: 'divider',
                                }}
                                title={`מבטא: ${theme.spec.accent}`}
                              />
                              <Box
                                sx={{
                                  width: 28,
                                  height: 28,
                                  bgcolor: theme.spec.info.main,
                                  borderRadius: 1,
                                  border: 1,
                                  borderColor: 'divider',
                                }}
                                title={`אינפו: ${theme.spec.info.main}`}
                              />
                              <Box
                                sx={{
                                  width: 28,
                                  height: 28,
                                  bgcolor: theme.spec.sidebar.bg,
                                  borderRadius: 1,
                                  border: 1,
                                  borderColor: 'divider',
                                }}
                                title={`רקע תפריט: ${theme.spec.sidebar.bg}`}
                              />
                            </Box>
                            {/* פס רקע ברירת מחדל */}
                            <Box
                              sx={{
                                height: 4,
                                bgcolor: theme.spec.background.default,
                                borderRadius: 0.5,
                                border: 1,
                                borderColor: 'divider',
                              }}
                              title={`רקע: ${theme.spec.background.default}`}
                            />
                          </Paper>
                        </Grid>
                      )
                    })}
                  </Grid>
                </AccordionDetails>
              </Accordion>

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  {t('settings.gemachLogo')}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar
                    src={localSettings.gemach_logo || undefined}
                    sx={{ 
                      width: 80, 
                      height: 80, 
                      bgcolor: 'primary.dark',
                      fontSize: 40,
                      color: 'white',
                    }}
                  >
                    {!localSettings.gemach_logo && 'ג'}
                  </Avatar>
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    hidden
                    onChange={handleLogoUpload}
                    aria-label="Upload logo image"
                  />
                  <Button
                    variant="outlined"
                    startIcon={<UploadIcon />}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {t('settings.uploadLogo')}
                  </Button>
                  {localSettings.gemach_logo && (
                    <Button
                      variant="text"
                      color="error"
                      onClick={() => setLocalSettings({ ...localSettings, gemach_logo: '' })}
                    >
                      {t('settings.removeLogo')}
                    </Button>
                  )}
                </Box>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', fontStyle: 'italic' }}>
                  הערה: תכונת המסגרת המותאמת אישית תופסק בגרסה זו בשל בעיות טכניות.
                  התכונה תחזור בגרסה עתידית לאחר פתרון מלא.
                </Typography>
              </Box>

              <TextField
                fullWidth
                label={t('settings.gemachName')}
                value={localSettings.gemach_name}
                onChange={(e) => setLocalSettings({ ...localSettings, gemach_name: e.target.value })}
                sx={{ mb: 3 }}
              />

              <TextField
                fullWidth
                label={t('settings.riskThreshold')}
                type="number"
                value={localSettings.risk_threshold}
                onChange={(e) => setLocalSettings({ ...localSettings, risk_threshold: e.target.value })}
                helperText={t('settings.riskThresholdHelp')}
                sx={{ mb: 3 }}
              />

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.idNumber')}</InputLabel>
                <Select
                  value={localSettings.id_required}
                  label={t('settings.idNumber')}
                  onChange={(e) => setLocalSettings({ ...localSettings, id_required: e.target.value })}
                >
                  <MenuItem value="optional">{t('settings.idOptional')}</MenuItem>
                  <MenuItem value="required">{t('settings.idRequired')}</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.currency')}</InputLabel>
                <Select
                  value={localSettings.currency}
                  label={t('settings.currency')}
                  onChange={(e) => setLocalSettings({ ...localSettings, currency: e.target.value })}
                >
                  <MenuItem value="ILS">{t('settings.shekel')}</MenuItem>
                  <MenuItem value="USD">{t('settings.dollar')}</MenuItem>
                  <MenuItem value="EUR">{t('settings.euro')}</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.dateFormat')}</InputLabel>
                <Select
                  value={localSettings.date_format}
                  label={t('settings.dateFormat')}
                  onChange={(e) => setLocalSettings({ ...localSettings, date_format: e.target.value })}
                >
                  <MenuItem value="gregorian">{t('settings.dateGregorian')}</MenuItem>
                  <MenuItem value="combined">{t('settings.dateCombined')}</MenuItem>
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label={t('settings.defaultLoanMonths')}
                type="number"
                value={localSettings.default_loan_months}
                onChange={(e) => setLocalSettings({ ...localSettings, default_loan_months: e.target.value })}
                sx={{ mb: 3 }}
              />

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.defaultLoanType')}</InputLabel>
                <Select
                  value={localSettings.default_loan_type || 'flexible'}
                  label={t('settings.defaultLoanType')}
                  onChange={(e) => setLocalSettings({ ...localSettings, default_loan_type: e.target.value })}
                >
                  <MenuItem value="flexible">{t('settings.loanTypeFlexible')}</MenuItem>
                  <MenuItem value="fixed">{t('settings.loanTypeFixed')}</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.showRecurringOptions')}</InputLabel>
                <Select
                  value={localSettings.show_recurring_options}
                  label={t('settings.showRecurringOptions')}
                  onChange={(e) => setLocalSettings({ ...localSettings, show_recurring_options: e.target.value })}
                >
                  <MenuItem value="yes">{t('settings.showRecurringYes')}</MenuItem>
                  <MenuItem value="no">{t('settings.showRecurringNo')}</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.showWaitlistTab')}</InputLabel>
                <Select
                  value={localSettings.show_waitlist_tab}
                  label={t('settings.showWaitlistTab')}
                  onChange={(e) => setLocalSettings({ ...localSettings, show_waitlist_tab: e.target.value })}
                >
                  <MenuItem value="yes">{t('settings.showWaitlistYes')}</MenuItem>
                  <MenuItem value="no">{t('settings.showWaitlistNo')}</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.showPaymentMethod')}</InputLabel>
                <Select
                  value={localSettings.show_payment_method}
                  label={t('settings.showPaymentMethod')}
                  onChange={(e) => setLocalSettings({ ...localSettings, show_payment_method: e.target.value })}
                >
                  <MenuItem value="no">{t('settings.showPaymentMethodNo')}</MenuItem>
                  <MenuItem value="yes">{t('settings.showPaymentMethodYes')}</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>{t('settings.emailProvider')}</InputLabel>
                <Select
                  value={localSettings.email_provider}
                  label={t('settings.emailProvider')}
                  onChange={(e) => setLocalSettings({ ...localSettings, email_provider: e.target.value })}
                >
                  <MenuItem value="gmail">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EmailIcon sx={{ fontSize: 18 }} /> {t('settings.emailGmail')}
                    </Box>
                  </MenuItem>
                  <MenuItem value="gmail_oauth">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EmailIcon sx={{ fontSize: 18 }} /> התחברות עם Google
                    </Box>
                  </MenuItem>
                  <MenuItem value="outlook">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EmailIcon sx={{ fontSize: 18 }} /> {t('settings.emailOutlook')}
                    </Box>
                  </MenuItem>
                  <MenuItem value="default">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EmailIcon sx={{ fontSize: 18 }} /> {t('settings.emailDefault')}
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>

              {localSettings.email_provider === 'gmail_oauth' && (
                <Box sx={{ mb: 3, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>התחברות עם חשבון Google</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                   לוחצים "התחבר עם Google", מאשרים בדפדפן, מסמנים בתיבת הסימון הרשאת שליחת מיילים, וזהו.
                    פרטי ההתחברות נשמרים באחסון המאובטח של Windows ואינם מועלים לשום שרת.
                  </Typography>

                  {googleError && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setGoogleError('')}>
                      {googleError}
                    </Alert>
                  )}

                  {localSettings.gmail_oauth_sender_address ? (
                    <Box>
                      <Typography variant="body2" sx={{ mb: 2 }}>
                        מחובר כעת עם: <strong>{localSettings.gmail_oauth_sender_address}</strong>
                      </Typography>
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={handleDisconnectGoogleAccount}
                        disabled={disconnectingGoogle}
                      >
                        {disconnectingGoogle ? 'מסיר חיבור…' : 'הסר חיבור לחשבון Google'}
                      </Button>
                    </Box>
                  ) : (
                    <Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                        במסך של Google יש להשאיר מסומנת את האפשרות "Send email on your behalf" (שליחת מייל בשמך), אחרת התוכנה לא תוכל לשלוח מיילים.
                      </Typography>
                      <Button variant="outlined" onClick={handleConnectGoogleAccount} disabled={connectingGoogle}>
                        {connectingGoogle ? 'ממתין לאישור בדפדפן…' : 'התחבר עם Google'}
                      </Button>
                    </Box>
                  )}
                </Box>
              )}

              <Divider sx={{ my: 3 }} />
              
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                הגדרות דוחות
              </Typography>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>סדר תאריכים בטבלת פרעונות בדוח לווה</InputLabel>
                <Select
                  value={localSettings.report_repayments_order}
                  label="סדר תאריכים בטבלת פרעונות בדוח לווה"
                  onChange={(e) => setLocalSettings({ ...localSettings, report_repayments_order: e.target.value as 'newest_first' | 'oldest_first' })}
                >
                  <MenuItem value="newest_first">החדש ביותר למעלה</MenuItem>
                  <MenuItem value="oldest_first">הישן ביותר למעלה</MenuItem>
                </Select>
              </FormControl>
            </CardContent>
          </Card>
        </Grid>

        {/* Preview + Auto Backup */}
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <VisibilityIcon /> {t('settings.preview')}
              </Typography>

              <Box
                sx={{
                  p: 3,
                  border: 2,
                  borderStyle: 'dashed',
                  borderColor: 'divider',
                  borderRadius: 2,
                  textAlign: 'center',
                }}
              >
                <Avatar
                  src={localSettings.gemach_logo || undefined}
                  sx={{ 
                    width: 100, 
                    height: 100, 
                    mx: 'auto', 
                    mb: 2, 
                    bgcolor: 'primary.dark',
                    fontSize: 48,
                    color: 'white',
                  }}
                >
                  {!localSettings.gemach_logo && 'ג'}
                </Avatar>
                <Typography variant="h5" fontWeight={600}>
                  {localSettings.gemach_name || 'שם הגמ"ח'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {t('settings.previewText')}
                </Typography>
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <BackupIcon /> {t('settings.autoBackup')}
              </Typography>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>{t('settings.autoBackup')}</InputLabel>
                <Select
                  value={localSettings.auto_backup}
                  label={t('settings.autoBackup')}
                  onChange={(e) => setLocalSettings({ ...localSettings, auto_backup: e.target.value })}
                >
                  <MenuItem value="off">{t('settings.autoBackupOff')}</MenuItem>
                  <MenuItem value="daily">{t('settings.autoBackupDaily')}</MenuItem>
                  <MenuItem value="weekly">{t('settings.autoBackupWeekly')}</MenuItem>
                  <MenuItem value="monthly">{t('settings.autoBackupMonthly')}</MenuItem>
                </Select>
              </FormControl>

              {localSettings.auto_backup !== 'off' && (
                <>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                    <TextField
                      fullWidth
                      label={t('settings.autoBackupPath')}
                      value={localSettings.auto_backup_path}
                      onChange={(e) => setLocalSettings({ ...localSettings, auto_backup_path: e.target.value })}
                      placeholder="C:\Backups\Gemach"
                      helperText={t('settings.autoBackupPathHelp')}
                    />
                    {('__TAURI__' in window || '__TAURI_INTERNALS__' in window) && (
                      <Button variant="outlined" onClick={handleBrowseBackupFolder} sx={{ whiteSpace: 'nowrap', height: 56 }}>
                        {t('settings.autoBackupBrowse')}
                      </Button>
                    )}
                  </Box>
                  {backupError && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                      {t('settings.autoBackupFallbackWarning', { path: backupError.path })}
                    </Alert>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <LockIcon color="primary" /> {t('settings.protection')}
              </Typography>

              {/* הפעלת הגנה - למעלה */}
              <FormControlLabel
                control={
                  <Switch
                    checked={protectionEnabled}
                    onChange={(e) => handleProtectionToggle(e.target.checked)}
                    color="primary"
                  />
                }
                label={t('settings.enableProtection')}
                sx={{ mb: 2, display: 'block' }}
              />

              {/* הגדרת סיסמה - מופיע רק כשההגנה מופעלת */}
              {protectionEnabled && (
                <>
                  <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                    <Typography variant="subtitle2" sx={{ mb: 2 }}>
                      {hasExistingPassword ? t('settings.changePassword') : t('settings.setPassword')}
                    </Typography>
                    {!hasExistingPassword && (
                      <Alert severity="warning" sx={{ mb: 2 }}>
                        {t('settings.passwordWarning')}
                      </Alert>
                    )}
                    <TextField
                      fullWidth
                      size="small"
                      type="password"
                      label={t('settings.newPassword')}
                      value={userPassword}
                      onChange={(e) => setUserPasswordState(e.target.value)}
                      placeholder={t('settings.passwordMinLength')}
                      sx={{ mb: 1 }}
                    />
                    <TextField
                      fullWidth
                      size="small"
                      type="password"
                      label={t('settings.confirmPassword')}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={t('settings.confirmPassword')}
                      sx={{ mb: 1 }}
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleSavePassword}
                      disabled={userPassword.length < 4}
                    >
                      {hasExistingPassword ? t('settings.updatePassword') : t('settings.savePassword')}
                    </Button>
                  </Box>

                  {/* רמז מותאם */}
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    {t('settings.passwordHint')}
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={customHint}
                    onChange={(e) => setCustomHintState(e.target.value)}
                    placeholder={t('settings.passwordHintPlaceholder')}
                    sx={{ mb: 1 }}
                  />
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleSaveCustomHint}
                  >
                    {t('settings.saveHint')}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* About & Updates */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoIcon /> מידע על האפליקציה
              </Typography>
              
              <Typography variant="body2" color="text.secondary">
                מינהל הגמ"ח
              </Typography>
              <Typography variant="h6" sx={{ mt: 1 }}>
                גרסה {appVersion}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <EmailIcon sx={{ fontSize: 16 }} /> {t('settings.developerEmail')}
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={handleOpenKofi}
                startIcon={<span style={{ fontSize: 16 }}>☕</span>}
                sx={{
                  mt: 1,
                  borderColor: KOFI_COLOR,
                  color: KOFI_COLOR,
                  '&:hover': { borderColor: KOFI_COLOR_HOVER, bgcolor: alpha(KOFI_COLOR, 0.08) },
                }}
              >
                תמכו בהמשך הפיתוח
              </Button>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <UpdateIcon /> עדכונים אוטומטיים
              </Typography>
              <Button
                variant="contained"
                fullWidth
                startIcon={<UpdateIcon />}
                onClick={handleCheckForUpdates}
                disabled={checkingUpdate}
                sx={{ mb: 1 }}
              >
                {checkingUpdate ? 'בודק עדכונים...' : 'בדוק עדכונים'}
              </Button>
              <Typography variant="caption" color="text.secondary" display="block" textAlign="center">
                האפליקציה בודקת עדכונים אוטומטית בכל הפעלה
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Funds Management - Accordion */}
        <Grid item xs={12}>
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccountBalanceWallet /> ניהול קופות
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                נהל קופות מרובות לניהול נפרד של כספי הלוואות, תרומות והפקדות. כל הלוואה/תרומה/הפקדה משויכת לקופה אחת.
              </Typography>
              <FundsManagement />
            </AccordionDetails>
          </Accordion>
        </Grid>

        {/* Field Customization - Accordion */}
        <Grid item xs={12}>
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <EditIcon /> שמות שדות בטפסי קליטה
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                <strong>מה זה "טפסי קליטה"?</strong> אלו הטפסים שבהם אתה מקליד נתונים במערכת — הלוואה חדשה, לווה חדש, תרומה, הפקדה וכו'. השינויים כאן משפיעים רק על שמות השדות <strong>בממשק המערכת</strong>, ולא על המסמכים המודפסים.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                לעריכת טקסטים במסמכים מודפסים (שטרות וקבלות) יש להשתמש בפאנל עיצוב המסמכים.
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.100' }}>
                      <TableCell>שדה</TableCell>
                      <TableCell>שם מותאם</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Object.entries(defaultFieldLabels).map(([key, defaultLabel]) => (
                      <TableRow key={key}>
                        <TableCell sx={{ color: 'text.secondary' }}>{defaultLabel}</TableCell>
                        <TableCell>
                          <TextField
                            size="small"
                            fullWidth
                            value={fieldLabels[key] || defaultLabel}
                            onChange={(e) => setFieldLabels({ ...fieldLabels, [key]: e.target.value })}
                            placeholder={defaultLabel}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Button
                variant="text"
                size="small"
                sx={{ mt: 1 }}
                onClick={() => setFieldLabels(defaultFieldLabels)}
              >
                אפס לברירת מחדל
              </Button>
            </AccordionDetails>
          </Accordion>
        </Grid>

        {/* Save Button */}
        <Grid item xs={12}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            size="large"
            fullWidth
          >
            {t('common.save')} {t('settings.title')}
          </Button>
        </Grid>
      </Grid>

      {/* Update Dialog */}
      <Dialog open={updateDialogOpen} onClose={() => !downloading && setUpdateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          עדכון חדש זמין! 🎉
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="h6" gutterBottom>
              גרסה {updateInfo?.version}
            </Typography>
            {updateInfo?.date && (
              <Typography variant="body2" color="text.secondary">
                תאריך פרסום: {new Date(updateInfo.date).toLocaleDateString('he-IL')}
              </Typography>
            )}
          </Box>

          {updateInfo?.body && (
            <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                מה חדש:
              </Typography>
              <ReleaseNotes text={stripInstallFooter(updateInfo.body)} />
            </Box>
          )}

          {downloading && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" gutterBottom>
                מוריד עדכון... {downloadProgress}%
              </Typography>
              <LinearProgress variant="determinate" value={downloadProgress} />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUpdateDialogOpen(false)} disabled={downloading}>
            אולי מאוחר יותר
          </Button>
          <Button 
            onClick={handleInstallUpdate} 
            variant="contained" 
            color="primary"
            disabled={downloading}
          >
            {downloading ? 'מוריד...' : 'עדכן עכשיו'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  )
}
