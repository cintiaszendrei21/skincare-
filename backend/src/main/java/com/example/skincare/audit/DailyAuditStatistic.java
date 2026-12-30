package com.example.skincare.audit;

public record DailyAuditStatistic(String date, String category, String productName, int price, boolean completed) {
}
