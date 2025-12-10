package com.example.householdbook.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.householdbook.entity.HouseholdTransaction;
import com.example.householdbook.service.HouseholdTransactionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Validated
public class HouseholdTransactionController {

	private final HouseholdTransactionService transactionService;

	// CREATE
	@PostMapping
	public ResponseEntity<HouseholdTransaction> createTransaction(
			@Valid @RequestBody HouseholdTransaction transaction, Principal principal) {

		HouseholdTransaction saved = transactionService.saveTransaction(transaction, principal.getName());
		return new ResponseEntity<>(saved, HttpStatus.CREATED);
	}

	// READ (All for User)
	@GetMapping
	public ResponseEntity<List<HouseholdTransaction>> getAllTransactions(Principal principal) {
		List<HouseholdTransaction> transactions = transactionService.findTransactionsByUser(principal.getName());
		return new ResponseEntity<>(transactions, HttpStatus.OK);
	}

	// READ (One)
	@GetMapping("/{id}")
	public ResponseEntity<HouseholdTransaction> getTransactionById(@PathVariable Long id, Principal principal) {
		return transactionService.findTransactionById(id, principal.getName())
				.map(t -> new ResponseEntity<>(t, HttpStatus.OK))
				.orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
	}

	// UPDATE
	@PutMapping("/{id}")
	public ResponseEntity<HouseholdTransaction> updateTransaction(
			@PathVariable Long id,
			@Valid @RequestBody HouseholdTransaction transaction,
			Principal principal) {
		return transactionService.updateTransaction(id, transaction, principal.getName())
				.map(updated -> new ResponseEntity<>(updated, HttpStatus.OK))
				.orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
	}

	// DELETE
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteTransaction(@PathVariable Long id, Principal principal) {
		try {
			transactionService.deleteTransaction(id, principal.getName());
			return new ResponseEntity<>(HttpStatus.NO_CONTENT);
		} catch (RuntimeException e) {
			return new ResponseEntity<>(HttpStatus.NOT_FOUND); // またはFORBIDDEN
		}
	}
	
	// CSVインポート
    @PostMapping("/import")
    public ResponseEntity<?> importTransactions(@RequestParam("file") MultipartFile file, Principal principal) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is empty");
        }

        try {
            transactionService.importCsv(file, principal.getName());
            return ResponseEntity.ok("CSV imported successfully");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Import failed: " + e.getMessage());
        }
    }
}