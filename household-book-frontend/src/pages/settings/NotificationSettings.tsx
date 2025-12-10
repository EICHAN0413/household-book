import React, { useState, useEffect } from 'react';
import { Container, Typography, Paper, Button, Box, Switch, FormControlLabel, Alert, Snackbar } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { registerPushNotification, notificationApi } from '../../services/api';

const NotificationSettings: React.FC = () => {
  const navigate = useNavigate();
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const checkSubscription = async () => {
      try {
        if (!('serviceWorker' in navigator)) {
          setLoading(false);
          return;
        }

        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        // 購読情報が存在すればON、なければOFF
        if (subscription) {
          setEnabled(true);
        } else {
          setEnabled(false);
        }
      } catch (error) {
        console.error('Failed to check subscription', error);
      } finally {
        setLoading(false);
      }
    };

    checkSubscription();
  }, []);

  const handleToggle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setLoading(true);
    
    try {
      if (checked) {
        // --- ONにする処理 ---
        await registerPushNotification();
        setEnabled(true);
        setMsg('通知を有効にしました');
      } else {
        // --- OFFにする処理 ---
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();

        if (subscription) {
          try {
            await notificationApi.unsubscribe(subscription.endpoint);
          } catch (err) {
            console.warn('バックエンドでの削除に失敗しましたが、ブラウザ側の解除を続行します', err);
          }
          await subscription.unsubscribe();
        }
        
        setEnabled(false);
        setMsg('通知を無効にしました');
      }
    } catch (error) {
      console.error(error);
      setMsg(`設定の変更に失敗しました: ${checked ? '有効化' : '無効化'}`);
      setEnabled(!checked);
    } finally {
      setLoading(false);
    }
  };

  const handleTestNotification = async () => {
    try {
      await notificationApi.sendTest();
      setMsg('テスト通知を送信しました。');
    } catch (error) {
      setMsg('テスト送信に失敗しました。');
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" gutterBottom>通知設定</Typography>
        
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <FormControlLabel
            control={<Switch checked={enabled} onChange={handleToggle} disabled={loading} />}
            label="プッシュ通知を有効にする"
          />
          
          {enabled && (
            <Button variant="contained" onClick={handleTestNotification}>
              テスト通知を送る
            </Button>
          )}

          <Box sx={{ mt: 2 }}>
            <Button variant="outlined" onClick={() => navigate('/settings')}>戻る</Button>
          </Box>
        </Box>
      </Paper>

      <Snackbar
        open={!!msg}
        autoHideDuration={4000}
        onClose={() => setMsg(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ width: '100%' }}>{msg}</Alert>
      </Snackbar>
    </Container>
  );
};

export default NotificationSettings;