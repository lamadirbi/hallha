package library;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public class Loan {
    public static final double FINE_PER_DAY = 2.0;

    private final String bookId;
    private final String memberId;
    private final LocalDate borrowDate;
    private final LocalDate dueDate;
    private LocalDate returnDate;

    public Loan(String bookId, String memberId, LocalDate borrowDate, LocalDate dueDate, LocalDate returnDate) {
        this.bookId = bookId;
        this.memberId = memberId;
        this.borrowDate = borrowDate;
        this.dueDate = dueDate;
        this.returnDate = returnDate;
    }

    public String getBookId() { return bookId; }
    public String getMemberId() { return memberId; }
    public LocalDate getBorrowDate() { return borrowDate; }
    public LocalDate getDueDate() { return dueDate; }
    public LocalDate getReturnDate() { return returnDate; }
    public boolean isActive() { return returnDate == null; }

    public long lateDays(LocalDate onDate) {
        LocalDate end = returnDate != null ? returnDate : onDate;
        long days = ChronoUnit.DAYS.between(dueDate, end);
        return Math.max(0, days);
    }

    public boolean isOverdue(LocalDate onDate) {
        return isActive() && onDate.isAfter(dueDate);
    }

    public double fine(LocalDate onDate) {
        return lateDays(onDate) * FINE_PER_DAY;
    }

    void close(LocalDate date) {
        this.returnDate = date;
    }

    @Override
    public String toString() {
        return String.format("%s ← %s | استعار: %s | الاستحقاق: %s | الإرجاع: %s",
                bookId, memberId, borrowDate, dueDate, returnDate == null ? "لم يُرجع بعد" : returnDate);
    }
}
