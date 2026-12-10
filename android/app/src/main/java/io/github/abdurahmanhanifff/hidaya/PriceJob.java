package io.github.abdurahmanhanifff.hidaya;

import android.app.job.JobParameters;
import android.app.job.JobService;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

/** Once a day, fetches market prices with bounded I/O and cancellable work. */
public class PriceJob extends JobService {
    static final String PREFS = "market";
    private static final int MAX_RESPONSE_BYTES = 1024 * 1024;
    private final AtomicInteger generation = new AtomicInteger();
    private volatile Thread worker;
    private volatile HttpURLConnection activeConnection;

    private String get(String address, int run) throws Exception {
        if (Thread.currentThread().isInterrupted() || run != generation.get()) {
            throw new InterruptedException("Price job stopped");
        }
        HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
        activeConnection = c;
        if (Thread.currentThread().isInterrupted() || run != generation.get()) {
            activeConnection = null;
            c.disconnect();
            throw new InterruptedException("Price job stopped");
        }
        c.setConnectTimeout(10000);
        c.setReadTimeout(15000);
        c.setRequestMethod("GET");
        c.setInstanceFollowRedirects(false);
        c.setRequestProperty("Accept", "application/json");
        try {
            int status = c.getResponseCode();
            if (status != HttpURLConnection.HTTP_OK) {
                throw new java.io.IOException("Price service returned HTTP " + status);
            }
            long length = c.getContentLengthLong();
            if (length > MAX_RESPONSE_BYTES) {
                throw new java.io.IOException("Price response exceeds size limit");
            }
            try (InputStream in = c.getInputStream();
                 ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) != -1) {
                    if (Thread.currentThread().isInterrupted() || run != generation.get()) {
                        throw new InterruptedException("Price job stopped");
                    }
                    if (out.size() + n > MAX_RESPONSE_BYTES) {
                        throw new java.io.IOException("Price response exceeds size limit");
                    }
                    out.write(buf, 0, n);
                }
                return new String(out.toByteArray(), StandardCharsets.UTF_8);
            }
        } finally {
            if (activeConnection == c) activeConnection = null;
            c.disconnect();
        }
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        final int run = generation.incrementAndGet();
        Thread task = new Thread(() -> {
            boolean again = false;
            try {
                double au = new JSONObject(get("https://api.gold-api.com/price/XAU", run)).getDouble("price");
                double ag = new JSONObject(get("https://api.gold-api.com/price/XAG", run)).getDouble("price");
                JSONObject rates = new JSONObject(get("https://open.er-api.com/v6/latest/USD", run)).getJSONObject("rates");
                if (run == generation.get() && au > 500 && au < 50000 && ag > 5 && ag < 2000
                        && ag < au && rates.optDouble("USD") == 1.0) {
                    JSONObject saved = new JSONObject();
                    saved.put("t", System.currentTimeMillis());
                    saved.put("au", au);
                    saved.put("ag", ag);
                    saved.put("rates", rates);
                    getSharedPreferences(PREFS, MODE_PRIVATE).edit().putString("data", saved.toString()).apply();
                } else if (run == generation.get()) {
                    again = true;
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                again = true;
            } catch (Exception e) {
                again = true;
            } finally {
                if (worker == Thread.currentThread()) worker = null;
                if (run == generation.get()) jobFinished(params, again);
            }
        }, "HidayaPriceJob");
        worker = task;
        task.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) {
        generation.incrementAndGet();
        HttpURLConnection c = activeConnection;
        if (c != null) c.disconnect();
        Thread task = worker;
        if (task != null) task.interrupt();
        return true;
    }
}
