/// Formats one CSV line, quoting fields that need it and neutralising spreadsheet formulas.
pub fn row<I, S>(fields: I) -> String
where
    I: IntoIterator<Item = S>,
    S: AsRef<str>,
{
    let mut line = fields
        .into_iter()
        .map(|field| escape(field.as_ref()))
        .collect::<Vec<_>>()
        .join(",");

    line.push_str("\r\n");
    line
}

fn escape(field: &str) -> String {
    // A leading =, +, - or @ makes spreadsheets run the cell as a formula...
    let field = match field.chars().next() {
        Some('=' | '+' | '@' | '\t' | '\r') => format!("'{field}"),
        Some('-') if field.parse::<f64>().is_err() => format!("'{field}"),
        _ => field.to_string(),
    };

    if field.contains([',', '"', '\n', '\r']) {
        format!("\"{}\"", field.replace('"', "\"\""))
    } else {
        field
    }
}

#[cfg(test)]
mod tests {
    use super::row;

    #[test]
    fn it_quotes_and_escapes_fields() {
        assert_eq!(row(["a", "b,c", "say \"hi\""]), "a,\"b,c\",\"say \"\"hi\"\"\"\r\n");
    }

    #[test]
    fn it_neutralises_formulas_but_keeps_negative_numbers() {
        assert_eq!(row(["=SUM(A1)", "-5", "-x", "@cmd"]), "'=SUM(A1),-5,'-x,'@cmd\r\n");
    }
}
