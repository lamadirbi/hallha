package library;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;

public class LibraryTest {
    private static int checks = 0;

    private static void check(boolean condition, String label) {
        checks++;
        if (!condition) throw new AssertionError("FAILED: " + label);
    }

    private static void expectLibraryError(Runnable action, String label) {
        checks++;
        try {
            action.run();
        } catch (LibraryException expected) {
            return;
        }
        throw new AssertionError("FAILED (no LibraryException): " + label);
    }

    public static void main(String[] args) throws Exception {
        Library lib = new Library();
        Book clean = lib.addBook("Clean Code", "Robert C. Martin", "برمجة", 2);
        Book algo = lib.addBook("Introduction to Algorithms", "Cormen", "خوارزميات", 1);
        Book db = lib.addBook("Database System Concepts", "Silberschatz", "قواعد بيانات", 1);
        Book java = lib.addBook("Effective Java", "Joshua Bloch", "برمجة", 1);
        check(clean.getId().equals("B-001") && java.getId().equals("B-004"), "auto book ids");

        Member s = lib.addMember("شهد", "s@example.com");
        Member m = lib.addMember("ميار", "m@example.com");
        check(s.getId().equals("M-001") && m.getId().equals("M-002"), "auto member ids");

        check(lib.search("java").size() == 1, "search is case-insensitive");
        check(lib.search("برمجة").size() == 2, "search by arabic category");

        LocalDate day = LocalDate.of(2026, 1, 1);
        Loan l1 = lib.borrowBook(clean.getId(), s.getId(), day);
        check(l1.getDueDate().equals(day.plusDays(14)), "default loan period 14 days");
        check(clean.getAvailableCopies() == 1, "borrow decrements available copies");
        check(lib.activeLoans().size() == 1, "active loans count");

        expectLibraryError(() -> lib.borrowBook(clean.getId(), s.getId(), day), "same member cannot borrow same title twice");
        lib.borrowBook(algo.getId(), s.getId(), day);
        lib.borrowBook(db.getId(), s.getId(), day);
        expectLibraryError(() -> lib.borrowBook(java.getId(), s.getId(), day), "max 3 active loans per member");
        expectLibraryError(() -> lib.borrowBook(algo.getId(), m.getId(), day), "cannot borrow when no copies available");

        double lateFine = lib.returnBook(algo.getId(), s.getId(), LocalDate.of(2026, 1, 18));
        check(Math.abs(lateFine - 6.0) < 0.0001, "late fine = 3 days * 2.0");
        check(algo.getAvailableCopies() == 1, "return restores available copies");
        double onTimeFine = lib.returnBook(db.getId(), s.getId(), LocalDate.of(2026, 1, 10));
        check(onTimeFine == 0.0, "on-time return has zero fine");
        expectLibraryError(() -> lib.returnBook(db.getId(), s.getId(), LocalDate.of(2026, 1, 10)), "cannot return twice");
        expectLibraryError(() -> lib.returnBook(clean.getId(), s.getId(), LocalDate.of(2025, 12, 31)), "return before borrow is rejected");

        check(lib.overdueLoans(LocalDate.of(2026, 1, 20)).size() == 1, "overdue loans detected");
        check(lib.overdueLoans(LocalDate.of(2026, 1, 10)).isEmpty(), "not overdue before due date");

        Path tmp = Files.createTempDirectory("hallha-library-test-");
        lib.save(tmp);
        Library loaded = Library.load(tmp);
        check(loaded.getBooks().size() == 4, "persistence: books");
        check(loaded.getMembers().size() == 2, "persistence: members");
        check(loaded.getLoans().size() == 3, "persistence: loans");
        check(loaded.findBook("B-001").getAvailableCopies() == 1, "persistence: available copies");
        check(loaded.activeLoans().size() == 1, "persistence: active loan state");
        check(loaded.addBook("New Book", "Author", "عام", 1).getId().equals("B-005"), "ids continue after load");
        check(loaded.addMember("عضو جديد", "n@example.com").getId().equals("M-003"), "member ids continue after load");

        System.out.println("ALL TESTS PASSED (" + checks + " checks)");
    }
}
