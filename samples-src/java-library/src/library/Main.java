package library;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import java.util.Scanner;

public class Main {
    private static final Path DATA_DIR = Path.of("data");

    public static void main(String[] args) {
        boolean demo = false;
        for (String arg : args) {
            if ("--demo".equals(arg)) demo = true;
        }
        if (demo) {
            runDemo();
            return;
        }
        runInteractive();
    }

    private static void runDemo() {
        Library library = new Library();
        library.addBook("Clean Code", "Robert C. Martin", "برمجة", 2);
        library.addBook("Introduction to Algorithms", "Cormen et al.", "خوارزميات", 1);
        library.addBook("Database System Concepts", "Silberschatz", "قواعد بيانات", 2);
        library.addBook("Effective Java", "Joshua Bloch", "برمجة", 1);

        Member shahd = library.addMember("شهد أبو النجا", "shahd@example.com");
        Member mayar = library.addMember("ميار أبو النجا", "mayar@example.com");
        Member ahmad = library.addMember("أحمد خالد", "ahmad@example.com");

        System.out.println("> استعارة: " + shahd.getName() + " ← Clean Code");
        library.borrowBook("B-001", shahd.getId(), LocalDate.of(2026, 12, 1));
        System.out.println("> استعارة: " + shahd.getName() + " ← Introduction to Algorithms");
        library.borrowBook("B-002", shahd.getId(), LocalDate.of(2026, 12, 3));
        System.out.println("> استعارة: " + mayar.getName() + " ← Effective Java");
        library.borrowBook("B-004", mayar.getId(), LocalDate.of(2026, 12, 5));
        System.out.println("> استعارة: " + ahmad.getName() + " ← Database System Concepts");
        library.borrowBook("B-003", ahmad.getId(), LocalDate.of(2026, 12, 10));

        try {
            library.borrowBook("B-002", mayar.getId(), LocalDate.of(2026, 12, 21));
        } catch (LibraryException ex) {
            System.out.println("> رفض تلقائي: " + ex.getMessage());
        }

        double lateFine = library.returnBook("B-002", shahd.getId(), LocalDate.of(2026, 12, 20));
        System.out.println("> إرجاع Introduction to Algorithms — غرامة تأخير: " + lateFine + " (3 أيام)");
        double onTimeFine = library.returnBook("B-004", mayar.getId(), LocalDate.of(2026, 12, 15));
        System.out.println("> إرجاع Effective Java في الموعد — الغرامة: " + onTimeFine);

        System.out.println("> بحث عن \"برمجة\":");
        for (Book book : library.search("برمجة")) System.out.println("  " + book);

        System.out.println();
        System.out.println(library.summary(LocalDate.of(2026, 12, 21)));

        try {
            library.save(DATA_DIR.resolve("demo"));
            Library reloaded = Library.load(DATA_DIR.resolve("demo"));
            System.out.println("تم حفظ البيانات واستعادتها بنجاح: "
                    + reloaded.getBooks().size() + " كتب، "
                    + reloaded.getMembers().size() + " أعضاء، "
                    + reloaded.getLoans().size() + " استعارات.");
        } catch (IOException ex) {
            System.out.println("تعذر حفظ البيانات: " + ex.getMessage());
        }
    }

    private static void runInteractive() {
        Library library = new Library();
        try {
            if (DATA_DIR.toFile().isDirectory()) library = Library.load(DATA_DIR);
        } catch (IOException ex) {
            System.out.println("تحذير: تعذر تحميل البيانات (" + ex.getMessage() + ") — سيتم البدء بقاعدة فارغة.");
        }

        Scanner input = new Scanner(System.in, StandardCharsets.UTF_8);
        while (true) {
            System.out.println();
            System.out.println("===== نظام إدارة المكتبة — حلّها =====");
            System.out.println("1) إضافة كتاب    2) إضافة عضو    3) استعارة كتاب");
            System.out.println("4) إرجاع كتاب    5) بحث          6) عرض التقرير");
            System.out.println("0) خروج");
            System.out.print("اختر: ");
            String choice = input.hasNextLine() ? input.nextLine().trim() : "0";
            try {
                switch (choice) {
                    case "1" -> {
                        System.out.print("العنوان: "); String title = input.nextLine();
                        System.out.print("المؤلف: "); String author = input.nextLine();
                        System.out.print("التصنيف: "); String category = input.nextLine();
                        System.out.print("عدد النسخ: "); int copies = Integer.parseInt(input.nextLine().trim());
                        System.out.println("تمت الإضافة: " + library.addBook(title, author, category, copies));
                    }
                    case "2" -> {
                        System.out.print("الاسم: "); String name = input.nextLine();
                        System.out.print("البريد: "); String email = input.nextLine();
                        System.out.println("تمت الإضافة: " + library.addMember(name, email));
                    }
                    case "3" -> {
                        System.out.print("رقم الكتاب: "); String bookId = input.nextLine().trim();
                        System.out.print("رقم العضو: "); String memberId = input.nextLine().trim();
                        System.out.println("تمت الاستعارة: " + library.borrowBook(bookId, memberId, LocalDate.now()));
                    }
                    case "4" -> {
                        System.out.print("رقم الكتاب: "); String bookId = input.nextLine().trim();
                        System.out.print("رقم العضو: "); String memberId = input.nextLine().trim();
                        double fine = library.returnBook(bookId, memberId, LocalDate.now());
                        System.out.println("تم الإرجاع. غرامة التأخير: " + fine);
                    }
                    case "5" -> {
                        System.out.print("كلمة البحث: "); String q = input.nextLine();
                        List<Book> results = library.search(q);
                        if (results.isEmpty()) System.out.println("لا توجد نتائج.");
                        for (Book book : results) System.out.println(book);
                    }
                    case "6" -> System.out.println(library.summary(LocalDate.now()));
                    case "0" -> {
                        library.save(DATA_DIR);
                        System.out.println("تم الحفظ. إلى اللقاء!");
                        return;
                    }
                    default -> System.out.println("خيار غير معروف.");
                }
            } catch (LibraryException | NumberFormatException ex) {
                System.out.println("خطأ: " + ex.getMessage());
            } catch (IOException ex) {
                System.out.println("خطأ في الحفظ: " + ex.getMessage());
            }
        }
    }
}
