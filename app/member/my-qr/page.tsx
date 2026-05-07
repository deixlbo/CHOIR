'use client';

import { useEffect, useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, RefreshCw, Share2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/hooks/use-toast';

export default function MyQRCodePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qrRef = useRef<HTMLDivElement>(null);

  const downloadQR = () => {
    if (!qrRef.current || !user) return;

    const svg = qrRef.current.querySelector('svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = 400;
      canvas.height = 400;
      
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 400, 400);
        ctx.drawImage(img, 0, 0, 400, 400);
      }

      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `${user.first_name}-${user.last_name}-QR.png`;
      downloadLink.href = pngFile;
      downloadLink.click();

      toast({
        title: 'QR Code Downloaded',
        description: 'Your QR code has been saved to your device.',
      });
    };

    img.crossOrigin = 'anonymous';
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const shareQR = async () => {
    if (!user) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Choir QR Code',
          text: `QR Code for ${user.first_name} ${user.last_name}`,
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      // Copy QR code data to clipboard
      await navigator.clipboard.writeText(user.qr_code);
      toast({
        title: 'Copied to Clipboard',
        description: 'Your QR code data has been copied.',
      });
    }
  };

  if (!user) {
    return (
      <div className="p-6 lg:p-8">
        <Skeleton className="h-[500px] max-w-md mx-auto" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-md mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">My QR Code</CardTitle>
            <CardDescription>
              Show this QR code to mark your attendance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* QR Code Display */}
            <div 
              ref={qrRef}
              className="flex justify-center p-6 bg-white rounded-xl border"
            >
              <QRCodeSVG
                value={user.qr_code}
                size={256}
                level="H"
                includeMargin={true}
                bgColor="#ffffff"
                fgColor="#000000"
              />
            </div>

            {/* Member Info */}
            <div className="text-center space-y-1">
              <h3 className="text-xl font-semibold">
                {user.first_name} {user.last_name}
              </h3>
              {user.voice_part && (
                <p className="text-muted-foreground">{user.voice_part} Section</p>
              )}
              <p className="text-sm text-muted-foreground font-mono">
                ID: {user.qr_code.slice(0, 8)}...
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={downloadQR}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button 
                variant="outline"
                className="flex-1"
                onClick={shareQR}
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>

            {/* Instructions */}
            <div className="rounded-lg bg-muted/50 p-4 space-y-2">
              <h4 className="font-medium text-sm">How to use:</h4>
              <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Present this QR code to the attendance scanner</li>
                <li>Wait for the confirmation beep/message</li>
                <li>Your attendance will be recorded automatically</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
