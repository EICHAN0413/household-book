package com.example.householdbook.service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.example.householdbook.entity.Category;
import com.example.householdbook.entity.HouseholdTransaction;
import com.example.householdbook.entity.User;
import com.example.householdbook.repository.CategoryRepository;
import com.example.householdbook.repository.HouseholdTransactionRepository;
import com.example.householdbook.repository.UserRepository;
import com.example.householdbook.type.TransactionType;

import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class HouseholdTransactionService {

	private final HouseholdTransactionRepository transactionRepository;
	private final UserRepository userRepository; 
	private final CategoryRepository categoryRepository;

	/**
     * ログインユーザーの家計簿データを取得する
     */
    @Transactional(readOnly = true)
    public List<HouseholdTransaction> findTransactionsByUser(String username) {
        // ユーザー名からUserエンティティを取得
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // そのユーザーのデータだけを返す
        return transactionRepository.findByUserOrderByTransactionDateDesc(user);
    }

    /**
     * ログインユーザーに紐づけて保存する
     */
    public HouseholdTransaction saveTransaction(HouseholdTransaction transaction, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // トランザクションにユーザーをセット
        transaction.setUser(user);
        
        return transactionRepository.save(transaction);
    }

    // 更新処理
    public Optional<HouseholdTransaction> updateTransaction(Long id, HouseholdTransaction updated, String username) {
        return transactionRepository.findById(id).map(existing -> {
            // 所有者チェック
            if (!existing.getUser().getUsername().equals(username)) {
                throw new RuntimeException("Access denied");
            }

            existing.setTransactionDate(updated.getTransactionDate());
            existing.setDescription(updated.getDescription());
            existing.setCategory(updated.getCategory());
            existing.setAmount(updated.getAmount());
            existing.setType(updated.getType());
            // Userは変更しない
            return transactionRepository.save(existing);
        });
    }

    // 削除処理
    public void deleteTransaction(Long id, String username) {
        transactionRepository.findById(id).ifPresent(t -> {
            if (!t.getUser().getUsername().equals(username)) {
                throw new RuntimeException("Access denied");
            }
            transactionRepository.deleteById(id);
        });
    }
    
    // ID検索 (所有者チェック付き)
    @Transactional(readOnly = true)
    public Optional<HouseholdTransaction> findTransactionById(Long id, String username) {
        return transactionRepository.findById(id).filter(t -> t.getUser().getUsername().equals(username));
    }
    
    /**
     * CSVインポート処理
     */
    public void importCsv(MultipartFile file, String username) throws IOException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // CSVの読み込み (UTF-8前提)
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            List<HouseholdTransaction> transactions = new ArrayList<>();
            boolean isHeader = true;

            while ((line = br.readLine()) != null) {
                // ヘッダー行（1行目）はスキップ
                if (isHeader) {
                    isHeader = false;
                    continue;
                }

                // カンマで分割 (簡易的な分割。ダブルクォート内のカンマには対応していない簡易版です)
                String[] data = line.split(",", -1);

                // フォーマット: ID, 日付, 種別, カテゴリ, 説明, 金額
                // 最低限必要なカラム数チェック
                if (data.length < 6) continue;

                // 1. 日付
                LocalDate date = LocalDate.parse(data[1]);

                // 2. 種別 (INCOME or EXPENSE)
                TransactionType type = TransactionType.valueOf(data[2]);

                // 3. カテゴリ (名前から検索し、なければ新規作成するロジック)
                String categoryName = data[3];
                // ユーザーの持っているカテゴリから探す（Streamでフィルタリング）
                List<Category> userCategories = categoryRepository.findByUserOrderByName(user);
                
                // カテゴリ名はStringで保存していますが、念のため存在チェックやCategoryテーブルとの整合性を意識する場合
                // 今回の設計ではTransactionにはStringで保存しているのでそのままセットします。
                // (もしCategoryエンティティを紐付けている場合は、ここでCategoryエンティティを検索・生成してセットします)
                
                // 4. 説明 (ダブルクォート除去)
                String description = data[4].replace("\"", "");

                // 5. 金額
                String amount = data[5];

                // エンティティ作成
                HouseholdTransaction transaction = new HouseholdTransaction();
                transaction.setUser(user);
                transaction.setTransactionDate(date);
                transaction.setType(type);
                transaction.setCategory(categoryName); // 文字列としてセット
                transaction.setDescription(description);
                transaction.setAmount(amount);

                transactions.add(transaction);
            }

            // 一括保存
            transactionRepository.saveAll(transactions);
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("CSV import failed: " + e.getMessage());
        }
    }
}