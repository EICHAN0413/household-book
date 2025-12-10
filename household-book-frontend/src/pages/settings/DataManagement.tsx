import React, { useState, useRef } from 'react';
import { Container, Typography, Paper, Button, Box, Divider, Alert, CircularProgress } from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import { useNavigate } from 'react-router-dom';
import { transactionApi } from '../../services/api';

const DataManagement: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // CSVエクスポート処理
  const handleExport = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const transactions = await transactionApi.getAll();
      
      if (transactions.length === 0) {
        setMsg({ type: 'error', text: 'データがありません。' });
        return;
      }

      // CSVヘッダー
      const header = "ID,日付,種別,カテゴリ,説明,金額\n";
      // CSVデータ行
      const rows = transactions.map(t => 
        `${t.id},${t.transactionDate},${t.type},${t.category},"${t.description}",${t.amount}`
      ).join("\n");

      const csvContent = header + rows;
      
      // ダウンロードリンクの生成
      const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `kakeibo_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setMsg({ type: 'success', text: 'エクスポートが完了しました。' });
    } catch (error) {
      console.error(error);
      setMsg({ type: 'error', text: 'データのエクスポートに失敗しました。' });
    } finally {
      setLoading(false);
    }
  };

  // インポート
  const handleImportClick = () => {
    // 非表示のinput要素をクリックさせる
    fileInputRef.current?.click();
  };

  // ファイルが選択された時の処理
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    
    // 拡張子チェック
    if (!file.name.endsWith('.csv')) {
      setMsg({ type: 'error', text: 'CSVファイルを選択してください。' });
      return;
    }

    if (!window.confirm(`${file.name} をインポートしますか？\n（重複チェックは行われません）`)) {
      // キャンセル時はinputをクリアして再選択できるようにする
      e.target.value = '';
      return;
    }

    setLoading(true);
    setMsg(null);

    try {
      await transactionApi.import(file);
      setMsg({ type: 'success', text: 'インポートが完了しました。' });
    } catch (error) {
      console.error(error);
      setMsg({ type: 'error', text: 'インポートに失敗しました。フォーマットを確認してください。' });
    } finally {
      setLoading(false);
      e.target.value = ''; // 処理後にinputをクリア
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" gutterBottom>データ管理</Typography>
        
        {msg && <Alert severity={msg.type} sx={{ mb: 2 }}>{msg.text}</Alert>}

        <Box sx={{ my: 3 }}>
          <Typography variant="h6" gutterBottom>エクスポート</Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            登録されているすべての家計簿データをCSV形式でダウンロードします。
          </Typography>
          <Button 
            variant="outlined" 
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <FileDownloadIcon />} 
            onClick={handleExport}
            disabled={loading}
          >
            CSVダウンロード
          </Button>
        </Box>

        <Divider />

        <Box sx={{ my: 3 }}>
          <Typography variant="h6" gutterBottom>インポート</Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            CSVファイルから家計簿データを一括登録します。
            <br />
            ※ エクスポートしたCSVと同じ形式（日付,種別,カテゴリ,説明,金額）で作成してください。
          </Typography>
          
          {/* 非表示のファイル入力 */}
          <input
            type="file"
            hidden
            ref={fileInputRef}
            accept=".csv"
            onChange={handleFileChange}
          />

          <Button 
            variant="outlined" 
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <FileUploadIcon />} 
            onClick={handleImportClick}
            disabled={loading}
          >
            ファイルを選択してインポート
          </Button>
        </Box>

        <Box sx={{ mt: 4 }}>
          <Button variant="outlined" onClick={() => navigate('/settings')}>戻る</Button>
        </Box>
      </Paper>
    </Container>
  );
};


export default DataManagement;