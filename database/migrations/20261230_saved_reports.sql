CREATE TABLE IF NOT EXISTS saved_reports (
    user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    report_id BIGINT NOT NULL REFERENCES item_reports(id) ON DELETE CASCADE,
    saved_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, report_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_reports_user_time
    ON saved_reports (user_id, saved_at DESC);
