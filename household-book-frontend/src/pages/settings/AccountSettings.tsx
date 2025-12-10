import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Paper, Box, Avatar, Divider, List, ListItem, ListItemButton,
  ListItemText, ListItemIcon, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress
} from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import EditIcon from '@mui/icons-material/Edit';
import KeyIcon from '@mui/icons-material/Key';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { useNavigate } from 'react-router-dom';
import { userApi } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext'; // ログアウト用
import type { UserProfile } from '../../types';
import axios from 'axios';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import { IconButton, Badge } from '@mui/material';


const AccountSettings: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // ダイアログ管理用ステート
  const [openUsernameDialog, setOpenUsernameDialog] = useState(false);
  const [openPasswordDialog, setOpenPasswordDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  // フォーム用ステート
  const [newUsername, setNewUsername] = useState('');
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  
  // エラー・メッセージ管理
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // プロフィール取得
  const fetchProfile = async () => {
    try {
      const data = await userApi.getMe();
      setProfile(data);
      setNewUsername(data.username);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- アバター変更処理 ---
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // サイズチェック (1MB以下)
      if (file.size > 1024 * 1024) {
        setError('ファイルサイズは1MB以下にしてください。');
        return;
      }

      try {
        await userApi.uploadAvatar(file);
        setSuccessMsg('アバター画像を変更しました。');
        await fetchProfile();
        // window.location.reload();
      } catch (err) {
        setError('画像のアップロードに失敗しました。');
      }
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // --- ユーザー名変更処理 ---
  const handleUsernameSubmit = async () => {
    setError(null);
    try {
      await userApi.changeUsername(newUsername);
      setSuccessMsg('ユーザー名を変更しました。');
      setOpenUsernameDialog(false);
        
      // プロフィール情報（画面上の表示名）を再取得して更新
      await fetchProfile(); 
      // ページリロード
      window.location.reload(); 
    } catch (err) {
      setError('ユーザー名の変更に失敗しました（既に使用されている可能性があります）。');
    }
  };

  // --- パスワード変更処理 ---
  const handlePasswordSubmit = async () => {
    setError(null);
    if (passwords.new !== passwords.confirm) {
      setError('新しいパスワードが一致しません。');
      return;
    }
    try {
      await userApi.changePassword(passwords.current, passwords.new);
      setSuccessMsg('パスワードを変更しました。');
      setOpenPasswordDialog(false);
      setPasswords({ current: '', new: '', confirm: '' }); // クリア
    } catch (err: any) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        setError('現在のパスワードが間違っています。');
      } else {
        setError('パスワードの変更に失敗しました。');
      }
    }
  };

  // --- アカウント削除処理 ---
  const handleDeleteAccount = async () => {
    try {
      await userApi.deleteAccount();
      // 削除後は強制ログアウト
      await logout();
      navigate('/login');
    } catch (err) {
      setError('アカウントの削除に失敗しました。');
      setOpenDeleteDialog(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ mt: 4, overflow: 'hidden' }}>
        {/* ヘッダー部分 */}
        <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: '#f5f5f5' }}>
          
          {/* ▼▼▼ アバター画像エリア（クリックで変更） ▼▼▼ */}
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            badgeContent={
              <IconButton component="label" sx={{ bgcolor: 'white', border: '1px solid #ccc', '&:hover': { bgcolor: '#f0f0f0' } }}>
                <CameraAltIcon fontSize="small" />
                <input type="file" hidden accept="image/*" onChange={handleAvatarChange} />
              </IconButton>
            }
          >
            <Avatar 
              sx={{ width: 80, height: 80, bgcolor: 'primary.main', border: '2px solid white' }}
              src={profile?.avatarBase64} // 画像があれば表示
            >
              {/* 画像がない場合は人型アイコン */}
              {!profile?.avatarBase64 && <AccountCircleIcon sx={{ fontSize: 50 }} />}
            </Avatar>
          </Badge>

          <Typography variant="h5" sx={{ mt: 2 }}>{profile?.username}</Typography>
          <Typography variant="body2" color="text.secondary">{profile?.email}</Typography>
        </Box>

        <Divider />

        {/* メッセージ表示 */}
        {successMsg && <Alert severity="success" onClose={() => setSuccessMsg(null)}>{successMsg}</Alert>}
        {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}

        {/* 操作リスト */}
        <List>
          <ListItem disablePadding>
            <ListItemButton onClick={() => setOpenUsernameDialog(true)}>
              <ListItemIcon><EditIcon /></ListItemIcon>
              <ListItemText primary="ユーザー名の変更" secondary="表示名を変更します" />
            </ListItemButton>
          </ListItem>
          
          <Divider variant="inset" component="li" />

          <ListItem disablePadding>
            <ListItemButton onClick={() => setOpenPasswordDialog(true)}>
              <ListItemIcon><KeyIcon /></ListItemIcon>
              <ListItemText primary="パスワードの変更" secondary="セキュリティのため定期的な変更を推奨" />
            </ListItemButton>
          </ListItem>

          <Divider variant="inset" component="li" />

          <ListItem disablePadding>
            <ListItemButton onClick={() => setOpenDeleteDialog(true)}>
              <ListItemIcon><DeleteForeverIcon color="error" /></ListItemIcon>
              <ListItemText 
                primary="アカウントの削除" 
                secondary="すべてのデータが完全に削除されます" 
                primaryTypographyProps={{ color: 'error' }}
              />
            </ListItemButton>
          </ListItem>
        </List>
        
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Button variant="outlined" onClick={() => navigate('/settings')}>設定一覧へ戻る</Button>
        </Box>
      </Paper>

      {/* --- ダイアログ: ユーザー名変更 --- */}
      <Dialog open={openUsernameDialog} onClose={() => setOpenUsernameDialog(false)} fullWidth>
        <DialogTitle>ユーザー名の変更</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus margin="dense" label="新しいユーザー名" fullWidth
            value={newUsername} onChange={(e) => setNewUsername(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUsernameDialog(false)}>キャンセル</Button>
          <Button onClick={handleUsernameSubmit} variant="contained">保存</Button>
        </DialogActions>
      </Dialog>

      {/* --- ダイアログ: パスワード変更 --- */}
      <Dialog open={openPasswordDialog} onClose={() => setOpenPasswordDialog(false)} fullWidth>
        <DialogTitle>パスワードの変更</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense" label="現在のパスワード" type="password" fullWidth
            value={passwords.current}
            onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
          />
          <TextField
            margin="dense" label="新しいパスワード" type="password" fullWidth
            value={passwords.new}
            onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
          />
          <TextField
            margin="dense" label="新しいパスワード（確認）" type="password" fullWidth
            value={passwords.confirm}
            onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPasswordDialog(false)}>キャンセル</Button>
          <Button onClick={handlePasswordSubmit} variant="contained">変更</Button>
        </DialogActions>
      </Dialog>

      {/* --- ダイアログ: アカウント削除確認 --- */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>本当に削除しますか？</DialogTitle>
        <DialogContent>
          <Typography>
            アカウントを削除すると、登録した家計簿データなど<b>すべての情報が完全に削除され、元に戻すことはできません。</b>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>キャンセル</Button>
          <Button onClick={handleDeleteAccount} color="error" variant="contained" startIcon={<DeleteForeverIcon />}>
            削除する
          </Button>
        </DialogActions>
      </Dialog>

    </Container>
  );
};

export default AccountSettings;