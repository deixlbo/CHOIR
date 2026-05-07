'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface QRScannerProps {
  onScan: (data: string) => void;
  onError?: (error: string) => void;
  className?: string;
}

export function QRScanner({ onScan, onError, className }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Get available cameras
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length) {
          setCameras(devices.map(d => ({ id: d.id, label: d.label })));
          setSelectedCamera(devices[0].id);
          setHasPermission(true);
        } else {
          setHasPermission(false);
        }
      })
      .catch(() => {
        setHasPermission(false);
      });

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  const startScanning = async () => {
    if (!containerRef.current || !selectedCamera) return;

    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        selectedCamera,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          onScan(decodedText);
          // Optionally stop after successful scan
          // stopScanning();
        },
        (errorMessage) => {
          // QR code not detected, ignore
        }
      );

      setIsScanning(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start scanner';
      onError?.(errorMessage);
      setHasPermission(false);
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current?.isScanning) {
      await scannerRef.current.stop();
      setIsScanning(false);
    }
  };

  const toggleScanning = () => {
    if (isScanning) {
      stopScanning();
    } else {
      startScanning();
    }
  };

  if (hasPermission === false) {
    return (
      <Card className={cn("", className)}>
        <CardHeader>
          <CardTitle className="text-lg">Camera Access Required</CardTitle>
          <CardDescription>
            Please allow camera access to scan QR codes for attendance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => window.location.reload()} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">QR Code Scanner</CardTitle>
            <CardDescription>
              {isScanning ? 'Point camera at member QR code' : 'Start scanner to mark attendance'}
            </CardDescription>
          </div>
          <Button
            onClick={toggleScanning}
            variant={isScanning ? 'destructive' : 'default'}
            size="sm"
          >
            {isScanning ? (
              <>
                <CameraOff className="w-4 h-4 mr-2" />
                Stop
              </>
            ) : (
              <>
                <Camera className="w-4 h-4 mr-2" />
                Start
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div
          id="qr-reader"
          ref={containerRef}
          className={cn(
            "w-full aspect-square max-w-sm mx-auto rounded-lg overflow-hidden bg-muted",
            !isScanning && "flex items-center justify-center"
          )}
        >
          {!isScanning && (
            <div className="text-center p-8">
              <Camera className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Click &quot;Start&quot; to begin scanning
              </p>
            </div>
          )}
        </div>

        {cameras.length > 1 && (
          <div className="mt-4">
            <label className="text-sm font-medium">Select Camera</label>
            <select
              value={selectedCamera}
              onChange={(e) => {
                setSelectedCamera(e.target.value);
                if (isScanning) {
                  stopScanning().then(startScanning);
                }
              }}
              className="mt-1 w-full px-3 py-2 border rounded-md bg-background"
            >
              {cameras.map((camera) => (
                <option key={camera.id} value={camera.id}>
                  {camera.label || `Camera ${camera.id}`}
                </option>
              ))}
            </select>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
