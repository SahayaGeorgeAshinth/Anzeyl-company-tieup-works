resource "aws_budgets_budget" "monthly" {
  name         = "anzeyl-monthly"
  budget_type  = "COST"
  limit_amount = tostring(var.monthly_budget_usd)
  limit_unit   = "USD"
  time_unit    = "MONTHLY"
  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED"
    subscriber_email_addresses = [var.alert_email]
  }
  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 100
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.alert_email]
  }
}

# Crashes and timeouts only. The API catches its own database and email errors, so those never count as Lambda
# "Errors": the two alarms below cover them.
resource "aws_cloudwatch_metric_alarm" "api_errors" {
  alarm_name          = "anzeyl-api-crashes"
  alarm_description   = "The API crashed or timed out. Look at the log group /aws/lambda/anzeyl-api."
  namespace           = "AWS/Lambda"
  metric_name         = "Errors"
  dimensions          = { FunctionName = aws_lambda_function.api.function_name }
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

# Every 5XX answer, including errors the API caught and turned into "Something went wrong".
resource "aws_cloudwatch_metric_alarm" "api_5xx" {
  alarm_name          = "anzeyl-api-5xx"
  alarm_description   = "A visitor got an error from the API, so an enquiry or login may have failed. Look at the log group /aws/lambda/anzeyl-api."
  namespace           = "AWS/Lambda"
  metric_name         = "Url5xxCount"
  dimensions          = { FunctionName = aws_lambda_function.api.function_name }
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

# Log lines written by api/src/app.ts for failures the visitor never sees. One is enough to raise the alarm.
locals {
  logged_failures = {
    "lead.mail_failed"  = "An enquiry alert email was not sent. Open /admin/ now: the enquiry should be there."
    "lead.save_failed"  = "An enquiry could not be saved. Its alert email, marked NOT SAVED, may be the only copy."
    "reset.mail_failed" = "A password reset email was not sent. Check Amazon SES."
  }
}

resource "aws_cloudwatch_log_metric_filter" "failure" {
  for_each       = local.logged_failures
  name           = "anzeyl-${replace(each.key, "/[._]/", "-")}"
  log_group_name = aws_cloudwatch_log_group.api.name
  # The quotes make CloudWatch match the exact text. Lambda puts a time and request id before the JSON, so a JSON pattern would miss it.
  pattern = "\"${each.key}\""
  metric_transformation {
    name      = each.key
    namespace = "Anzeyl"
    value     = "1"
  }
}

resource "aws_cloudwatch_metric_alarm" "failure" {
  for_each            = local.logged_failures
  alarm_name          = "anzeyl-${replace(each.key, "/[._]/", "-")}"
  alarm_description   = each.value
  namespace           = "Anzeyl"
  metric_name         = aws_cloudwatch_log_metric_filter.failure[each.key].metric_transformation[0].name
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"
  alarm_actions       = [aws_sns_topic.alerts.arn]
}

# Goes to alert_email, not the lead inbox: if lead emails break, this message must still arrive.
resource "aws_sns_topic" "alerts" {
  name = "anzeyl-alerts"
}

resource "aws_sns_topic_subscription" "alerts_email" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}
