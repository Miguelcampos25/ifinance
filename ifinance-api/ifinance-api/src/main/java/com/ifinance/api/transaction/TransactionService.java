package com.ifinance.api.transaction;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ifinance.api.category.Category;
import com.ifinance.api.category.CategoryRepository;
import com.ifinance.api.error.BusinessException;
import com.ifinance.api.error.NotFoundException;
import com.ifinance.api.user.UserRepository;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public TransactionService(TransactionRepository transactionRepository, CategoryRepository categoryRepository,
            UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> search(Long userId, TransactionType type,
            LocalDate initialDate, LocalDate finalDate) {
        if (initialDate != null && finalDate != null && initialDate.isAfter(finalDate)) {
            throw new BusinessException("A data inicial não pode ser posterior à data final.");
        }
        Sort sort = Sort.by(Sort.Direction.DESC, "date").and(Sort.by(Sort.Direction.DESC, "id"));
        return transactionRepository
                .findAll(TransactionSpecs.filter(userId, type, initialDate, finalDate), sort)
                .stream().map(TransactionResponse::of).toList();
    }

    @Transactional(readOnly = true)
    public TransactionResponse findById(Long userId, Long id) {
        return TransactionResponse.of(getOwned(userId, id));
    }

    @Transactional
    public TransactionResponse create(Long userId, TransactionRequest request) {
        Transaction transaction = new Transaction();
        transaction.setUser(userRepository.getReferenceById(userId));
        apply(transaction, userId, request);
        return TransactionResponse.of(transactionRepository.save(transaction));
    }

    @Transactional
    public TransactionResponse update(Long userId, Long id, TransactionRequest request) {
        Transaction transaction = getOwned(userId, id);
        apply(transaction, userId, request);
        return TransactionResponse.of(transactionRepository.save(transaction));
    }

    @Transactional
    public void delete(Long userId, Long id) {
        transactionRepository.delete(getOwned(userId, id));
    }

    private Transaction getOwned(Long userId, Long id) {
        return transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new NotFoundException("Transação não encontrada."));
    }

    private void apply(Transaction transaction, Long userId, TransactionRequest request) {
        transaction.setType(request.type());
        transaction.setDate(request.date());
        transaction.setAmount(request.amount());
        transaction.setDescription(request.description().trim());
        transaction.setCategory(resolveCategory(userId, request.categoryId()));
    }

    private Category resolveCategory(Long userId, Long categoryId) {
        if (categoryId == null) {
            return null;
        }
        return categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new NotFoundException("Categoria não encontrada."));
    }
}
