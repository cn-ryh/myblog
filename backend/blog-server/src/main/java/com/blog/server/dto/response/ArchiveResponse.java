package com.blog.server.dto.response;

import java.util.List;

public class ArchiveResponse {

    private List<ArchiveYear> years;

    public ArchiveResponse(List<ArchiveYear> years) {
        this.years = years;
    }

    public List<ArchiveYear> getYears() { return years; }
    public void setYears(List<ArchiveYear> years) { this.years = years; }

    public static class ArchiveYear {
        private int year;
        private List<ArchiveMonth> months;

        public ArchiveYear(int year, List<ArchiveMonth> months) {
            this.year = year;
            this.months = months;
        }

        public int getYear() { return year; }
        public void setYear(int year) { this.year = year; }

        public List<ArchiveMonth> getMonths() { return months; }
        public void setMonths(List<ArchiveMonth> months) { this.months = months; }
    }

    public static class ArchiveMonth {
        private int month;
        private int count;

        public ArchiveMonth(int month, int count) {
            this.month = month;
            this.count = count;
        }

        public int getMonth() { return month; }
        public void setMonth(int month) { this.month = month; }

        public int getCount() { return count; }
        public void setCount(int count) { this.count = count; }
    }
}
