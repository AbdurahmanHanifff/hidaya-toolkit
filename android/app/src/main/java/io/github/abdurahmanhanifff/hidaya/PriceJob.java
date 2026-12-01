package io.github.abdurahmanhanifff.hidaya;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Once a day, in the background, fetches gold and silver prices and exchange rates and saves them. */
public class PriceJob extends JobService {
    static final String PREFS = "market";

    private static String get(String address) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toString("UTF-8");
        } finally {
            c.disconnect();
        }
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        new Thread(() -> {
            boolean again = false;
            try {
                double au = new JSONObject(get("https://api.gold-api.com/price/XAU")).getDouble("price");
                double ag = new JSONObject(get("https://api.gold-api.com/price/XAG")).getDouble("price");
                JSONObject rates = new JSONObject(get("https://open.er-api.com/v6/latest/USD")).getJSONObject("rates");
                if (au > 500 && au < 50000 && ag > 5 && ag < 2000 && ag < au && rates.optDouble("USD") == 1.0) {
                    JSONObject saved = new JSONObject();
                    saved.put("t", System.currentTimeMillis());
                    saved.put("au", au);
                    saved.put("ag", ag);
                    saved.put("rates", rates);
                    getSharedPreferences(PREFS, MODE_PRIVATE).edit().putString("data", saved.toString()).apply();
                } else again = true;
            } catch (Exception e) {
                again = true;
            }
            jobFinished(params, again);
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        return true;
    }
}
