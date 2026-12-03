-- CreateIndex
CREATE INDEX "MaintenanceReport_createdAt_idx" ON "MaintenanceReport"("createdAt");

-- CreateIndex
CREATE INDEX "MaintenanceReport_owner_idx" ON "MaintenanceReport"("owner");

-- CreateIndex
CREATE INDEX "MaintenanceReport_status_idx" ON "MaintenanceReport"("status");

-- CreateIndex
CREATE INDEX "MaintenanceReport_category_idx" ON "MaintenanceReport"("category");

-- CreateIndex
CREATE INDEX "Favorite_reportId_idx" ON "Favorite"("reportId");
