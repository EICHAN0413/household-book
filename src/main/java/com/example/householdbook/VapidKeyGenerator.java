package com.example.householdbook;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Security;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.util.Base64;

import org.bouncycastle.jce.provider.BouncyCastleProvider;

public class VapidKeyGenerator {

    public static void main(String[] args) throws Exception {
        // 1. プロバイダの追加
        if (Security.getProvider(BouncyCastleProvider.PROVIDER_NAME) == null) {
            Security.addProvider(new BouncyCastleProvider());
        }

        // 2. キーペアの生成 (標準Java API)
        KeyPairGenerator keyPairGenerator = KeyPairGenerator.getInstance("EC", "BC");
        keyPairGenerator.initialize(new ECGenParameterSpec("secp256r1"));
        KeyPair keyPair = keyPairGenerator.generateKeyPair();

        ECPublicKey publicKey = (ECPublicKey) keyPair.getPublic();
        ECPrivateKey privateKey = (ECPrivateKey) keyPair.getPrivate();

        // 3. バイト配列の抽出 (手動で行うことでエラーを回避)
        
        // Public Key: 0x04 + X(32bytes) + Y(32bytes)
        byte[] x = adjustTo32Bytes(publicKey.getW().getAffineX().toByteArray());
        byte[] y = adjustTo32Bytes(publicKey.getW().getAffineY().toByteArray());
        
        byte[] publicKeyBytes = new byte[65];
        publicKeyBytes[0] = 0x04; // Uncompressed point indicator
        System.arraycopy(x, 0, publicKeyBytes, 1, 32);
        System.arraycopy(y, 0, publicKeyBytes, 33, 32);

        // Private Key: S(32bytes)
        byte[] privateKeyBytes = adjustTo32Bytes(privateKey.getS().toByteArray());

        // 4. Base64 (URL Safe, Paddingなし) 文字列に変換
        String publicKeyStr = Base64.getUrlEncoder().withoutPadding().encodeToString(publicKeyBytes);
        String privateKeyStr = Base64.getUrlEncoder().withoutPadding().encodeToString(privateKeyBytes);

        // 5. 結果出力
        System.out.println("=========================================");
        System.out.println("VAPID Keys Generated Successfully!");
        System.out.println("=========================================");
        System.out.println("vapid.public.key=" + publicKeyStr);
        System.out.println("vapid.private.key=" + privateKeyStr);
        System.out.println("=========================================");
    }

    // BigIntegerのバイト配列を固定長(32バイト)に調整するヘルパーメソッド
    private static byte[] adjustTo32Bytes(byte[] arr) {
        if (arr.length == 32) {
            return arr;
        }
        byte[] res = new byte[32];
        if (arr.length > 32) {
            // 先頭の符号ビット(0x00)などをカット
            System.arraycopy(arr, arr.length - 32, res, 0, 32);
        } else {
            // 足りない場合は先頭を0埋め
            System.arraycopy(arr, 0, res, 32 - arr.length, arr.length);
        }
        return res;
    }
}