package library;

public class Book {
    private final String id;
    private final String title;
    private final String author;
    private final String category;
    private final int totalCopies;
    private int availableCopies;

    public Book(String id, String title, String author, String category, int totalCopies, int availableCopies) {
        if (totalCopies < 1) throw new IllegalArgumentException("عدد النسخ يجب أن يكون 1 على الأقل");
        this.id = id;
        this.title = title;
        this.author = author;
        this.category = category;
        this.totalCopies = totalCopies;
        this.availableCopies = availableCopies;
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getAuthor() { return author; }
    public String getCategory() { return category; }
    public int getTotalCopies() { return totalCopies; }
    public int getAvailableCopies() { return availableCopies; }
    public boolean isAvailable() { return availableCopies > 0; }

    void takeCopy() {
        if (availableCopies == 0) throw new IllegalStateException("لا توجد نسخ متاحة");
        availableCopies--;
    }

    void giveBackCopy() {
        if (availableCopies < totalCopies) availableCopies++;
    }

    @Override
    public String toString() {
        return String.format("%s | %s — %s | %s | متاح %d/%d", id, title, author, category, availableCopies, totalCopies);
    }
}
