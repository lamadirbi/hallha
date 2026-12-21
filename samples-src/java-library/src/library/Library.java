package library;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

public class Library {
    public static final int MAX_ACTIVE_LOANS = 3;
    public static final int DEFAULT_LOAN_DAYS = 14;

    private final List<Book> books = new ArrayList<>();
    private final List<Member> members = new ArrayList<>();
    private final List<Loan> loans = new ArrayList<>();

    public Book addBook(String title, String author, String category, int copies) {
        requireText(title, "عنوان الكتاب مطلوب");
        requireText(author, "اسم المؤلف مطلوب");
        if (copies < 1) throw new LibraryException("عدد النسخ يجب أن يكون 1 على الأقل");
        Book book = new Book(nextBookId(), clean(title), clean(author), clean(category), copies, copies);
        books.add(book);
        return book;
    }

    public Member addMember(String name, String email) {
        requireText(name, "اسم العضو مطلوب");
        Member member = new Member(nextMemberId(), clean(name), clean(email));
        members.add(member);
        return member;
    }

    public Loan borrowBook(String bookId, String memberId, LocalDate borrowDate) {
        return borrowBook(bookId, memberId, borrowDate, DEFAULT_LOAN_DAYS);
    }

    public Loan borrowBook(String bookId, String memberId, LocalDate borrowDate, int days) {
        if (days < 1) throw new LibraryException("مدة الاستعارة يجب أن تكون يوماً واحداً على الأقل");
        Book book = findBook(bookId);
        Member member = findMember(memberId);

        long active = loans.stream()
                .filter(l -> l.isActive() && l.getMemberId().equals(memberId))
                .count();
        if (active >= MAX_ACTIVE_LOANS) {
            throw new LibraryException("وصل العضو " + member.getName() + " للحد الأقصى (" + MAX_ACTIVE_LOANS + " استعارات)");
        }
        boolean alreadyBorrowed = loans.stream()
                .anyMatch(l -> l.isActive() && l.getMemberId().equals(memberId) && l.getBookId().equals(bookId));
        if (alreadyBorrowed) {
            throw new LibraryException("العضو يستعير نسخة من هذا الكتاب حالياً");
        }
        if (!book.isAvailable()) {
            throw new LibraryException("لا توجد نسخ متاحة من كتاب: " + book.getTitle());
        }

        book.takeCopy();
        Loan loan = new Loan(bookId, memberId, borrowDate, borrowDate.plusDays(days), null);
        loans.add(loan);
        return loan;
    }

    public double returnBook(String bookId, String memberId, LocalDate returnDate) {
        Loan loan = loans.stream()
                .filter(l -> l.isActive() && l.getBookId().equals(bookId) && l.getMemberId().equals(memberId))
                .findFirst()
                .orElseThrow(() -> new LibraryException("لا توجد استعارة نشطة لهذا الكتاب لدى العضو"));
        if (returnDate.isBefore(loan.getBorrowDate())) {
            throw new LibraryException("تاريخ الإرجاع لا يمكن أن يسبق تاريخ الاستعارة");
        }
        loan.close(returnDate);
        findBook(bookId).giveBackCopy();
        return loan.fine(returnDate);
    }

    public Book findBook(String bookId) {
        return books.stream()
                .filter(b -> b.getId().equalsIgnoreCase(bookId))
                .findFirst()
                .orElseThrow(() -> new LibraryException("الكتاب غير موجود: " + bookId));
    }

    public Member findMember(String memberId) {
        return members.stream()
                .filter(m -> m.getId().equalsIgnoreCase(memberId))
                .findFirst()
                .orElseThrow(() -> new LibraryException("العضو غير موجود: " + memberId));
    }

    public List<Book> search(String query) {
        if (query == null || query.isBlank()) return List.copyOf(books);
        String q = query.trim().toLowerCase(Locale.ROOT);
        List<Book> result = new ArrayList<>();
        for (Book book : books) {
            if (book.getTitle().toLowerCase(Locale.ROOT).contains(q)
                    || book.getAuthor().toLowerCase(Locale.ROOT).contains(q)
                    || book.getCategory().toLowerCase(Locale.ROOT).contains(q)
                    || book.getId().toLowerCase(Locale.ROOT).contains(q)) {
                result.add(book);
            }
        }
        return result;
    }

    public List<Book> availableBooks() {
        return books.stream().filter(Book::isAvailable).toList();
    }

    public List<Loan> loansOf(String memberId) {
        return loans.stream().filter(l -> l.getMemberId().equalsIgnoreCase(memberId)).toList();
    }

    public List<Loan> activeLoans() {
        return loans.stream().filter(Loan::isActive).toList();
    }

    public List<Loan> overdueLoans(LocalDate asOf) {
        return loans.stream().filter(l -> l.isOverdue(asOf)).toList();
    }

    public List<Book> getBooks() { return Collections.unmodifiableList(books); }
    public List<Member> getMembers() { return Collections.unmodifiableList(members); }
    public List<Loan> getLoans() { return Collections.unmodifiableList(loans); }

    public int totalCopies() {
        return books.stream().mapToInt(Book::getTotalCopies).sum();
    }

    public int availableCopies() {
        return books.stream().mapToInt(Book::getAvailableCopies).sum();
    }

    public String summary(LocalDate asOf) {
        StringBuilder sb = new StringBuilder();
        sb.append("=== تقرير مكتبة حلّها ===\n");
        sb.append("العناوين: ").append(books.size())
          .append(" | النسخ: ").append(totalCopies())
          .append(" | المتاح: ").append(availableCopies())
          .append(" | الأعضاء: ").append(members.size()).append('\n');
        sb.append("استعارات نشطة: ").append(activeLoans().size())
          .append(" | متأخرة في ").append(asOf).append(": ").append(overdueLoans(asOf).size()).append('\n');
        sb.append("--- الكتب ---\n");
        for (Book b : books) sb.append("  ").append(b).append('\n');
        sb.append("--- الاستعارات ---\n");
        for (Loan l : loans) {
            sb.append("  ").append(l);
            if (l.isActive() && l.isOverdue(asOf)) {
                sb.append(" | تأخير: ").append(daysLabel(l.lateDays(asOf))).append(" | غرامة حالية: ").append(l.fine(asOf));
            } else if (!l.isActive() && l.fine(l.getReturnDate()) > 0) {
                sb.append(" | غرامة التأخير: ").append(l.fine(l.getReturnDate()));
            }
            sb.append('\n');
        }
        return sb.toString();
    }

    public void save(Path dir) throws IOException {
        Files.createDirectories(dir);
        List<String> bookLines = new ArrayList<>();
        for (Book b : books) {
            bookLines.add(String.join("|", b.getId(), b.getTitle(), b.getAuthor(), b.getCategory(),
                    String.valueOf(b.getTotalCopies()), String.valueOf(b.getAvailableCopies())));
        }
        List<String> memberLines = new ArrayList<>();
        for (Member m : members) {
            memberLines.add(String.join("|", m.getId(), m.getName(), m.getEmail()));
        }
        List<String> loanLines = new ArrayList<>();
        for (Loan l : loans) {
            loanLines.add(String.join("|", l.getBookId(), l.getMemberId(), l.getBorrowDate().toString(),
                    l.getDueDate().toString(), l.getReturnDate() == null ? "" : l.getReturnDate().toString()));
        }
        Files.write(dir.resolve("books.txt"), bookLines, StandardCharsets.UTF_8);
        Files.write(dir.resolve("members.txt"), memberLines, StandardCharsets.UTF_8);
        Files.write(dir.resolve("loans.txt"), loanLines, StandardCharsets.UTF_8);
    }

    public static Library load(Path dir) throws IOException {
        Library lib = new Library();
        Path booksFile = dir.resolve("books.txt");
        if (Files.exists(booksFile)) {
            for (String line : Files.readAllLines(booksFile, StandardCharsets.UTF_8)) {
                if (line.isBlank()) continue;
                String[] p = line.split("\\|", -1);
                if (p.length != 6) throw new IOException("سطر كتاب غير صالح: " + line);
                lib.books.add(new Book(p[0], p[1], p[2], p[3], Integer.parseInt(p[4]), Integer.parseInt(p[5])));
            }
        }
        Path membersFile = dir.resolve("members.txt");
        if (Files.exists(membersFile)) {
            for (String line : Files.readAllLines(membersFile, StandardCharsets.UTF_8)) {
                if (line.isBlank()) continue;
                String[] p = line.split("\\|", -1);
                if (p.length != 3) throw new IOException("سطر عضو غير صالح: " + line);
                lib.members.add(new Member(p[0], p[1], p[2]));
            }
        }
        Path loansFile = dir.resolve("loans.txt");
        if (Files.exists(loansFile)) {
            for (String line : Files.readAllLines(loansFile, StandardCharsets.UTF_8)) {
                if (line.isBlank()) continue;
                String[] p = line.split("\\|", -1);
                if (p.length != 5) throw new IOException("سطر استعارة غير صالح: " + line);
                LocalDate returned = p[4].isEmpty() ? null : LocalDate.parse(p[4]);
                lib.loans.add(new Loan(p[0], p[1], LocalDate.parse(p[2]), LocalDate.parse(p[3]), returned));
            }
        }
        return lib;
    }

    private String nextBookId() {
        int max = 0;
        for (Book b : books) {
            String id = b.getId();
            if (id.startsWith("B-")) {
                try { max = Math.max(max, Integer.parseInt(id.substring(2))); } catch (NumberFormatException ignored) { }
            }
        }
        return String.format("B-%03d", max + 1);
    }

    private String nextMemberId() {
        int max = 0;
        for (Member m : members) {
            String id = m.getId();
            if (id.startsWith("M-")) {
                try { max = Math.max(max, Integer.parseInt(id.substring(2))); } catch (NumberFormatException ignored) { }
            }
        }
        return String.format("M-%03d", max + 1);
    }

    private static String daysLabel(long days) {
        if (days == 1) return "يوم واحد";
        if (days == 2) return "يومان";
        if (days >= 3 && days <= 10) return days + " أيام";
        return days + " يوماً";
    }

    private static void requireText(String value, String message) {
        if (value == null || value.isBlank()) throw new LibraryException(message);
    }

    private static String clean(String value) {
        return value == null ? "" : value.replace("|", "/").replace("\n", " ").replace("\r", " ").trim();
    }
}
